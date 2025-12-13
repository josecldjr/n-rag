import { Worker, Job } from 'bullmq';
import { createRedisConnection } from '../config/redis';
import {
  FILE_PROCESSING_QUEUE_NAME,
  FileProcessingJobData,
} from '../queues/fileProcessingQueue';
import { routeFileProcessing } from '../services/fileProcessingRouter';
import { container } from '../container/inversify.config';
import { TYPES } from '../container/types';
import { FileRepository } from '../repositories/fileRepository';
import { ProcessingStatus } from '../entities/file';
import { EventEmitterService } from '../services/eventEmitterService';
import { ChatRepository } from '../repositories/chatRepository';
import { ChatMessageRepository } from '../repositories/chatMessageRepository';

// Creates shared Redis connection
const connection = createRedisConnection();

// Creates worker to process files
export const fileProcessingWorker = new Worker<FileProcessingJobData>(
  FILE_PROCESSING_QUEUE_NAME,
  async (job: Job<FileProcessingJobData>) => {
    const { fileId, fileType } = job.data;

    console.log(
      `[File Processing] Processing file: (ID: ${fileId}) Type: ${fileType}`,
    );

    const fileRepository = container.get<FileRepository>(TYPES.FileRepository);
    const eventEmitter = container.get<EventEmitterService>(TYPES.EventEmitterService);

    try {
      // Get file to get caseId
      const file = await fileRepository.findById(fileId);
      if (!file) {
        throw new Error(`File with ID ${fileId} not found`);
      }

      // Updates status to STARTED
      await fileRepository.updateProcessingStatus(fileId, {
        status: ProcessingStatus.STARTED,
        progress: 10,
        error: null,
        startedAt: new Date(),
      });

      console.log(`[File Processing] Status updated to STARTED: ${fileId}`);

      // Emit processing status changed event
      eventEmitter.emitFileProcessingStatusChanged(
        fileId,
        file.caseId,
        ProcessingStatus.STARTED,
        10,
      );

      await routeFileProcessing(job.data);

      // Get updated file to ensure we have latest data
      const updatedFile = await fileRepository.findById(fileId);
      if (!updatedFile) {
        throw new Error(`File with ID ${fileId} not found after processing`);
      }

      // Updates status to FINISHED
      await fileRepository.updateProcessingStatus(fileId, {
        status: ProcessingStatus.FINISHED,
        progress: 100,
        completedAt: new Date(),
      });

      console.log(`[File Processing] File processed successfully: ${fileId}`);

      // Emit processing status changed event
      eventEmitter.emitFileProcessingStatusChanged(
        fileId,
        updatedFile.caseId,
        ProcessingStatus.FINISHED,
        100,
      );

      // Send notification message to chat
      console.log(`[File Processing] Starting notification process for file ${updatedFile.name} (caseId: ${updatedFile.caseId})`);
      
      try {
        // Verify container is available
        if (!container) {
          throw new Error('Container is not available');
        }
        
        // Get repositories from container
        let chatRepository: ChatRepository;
        let chatMessageRepository: ChatMessageRepository;
        
        try {
          chatRepository = container.get<ChatRepository>(TYPES.ChatRepository);
          chatMessageRepository = container.get<ChatMessageRepository>(TYPES.ChatMessageRepository);
          console.log(`[File Processing] Repositories obtained successfully`);
        } catch (containerError) {
          console.error(`[File Processing] Error getting repositories from container:`, containerError);
          throw containerError;
        }

        // Get the first chat for the case (there's always at least one)
        const chats = await chatRepository.findAllByCase(updatedFile.caseId);
        console.log(`[File Processing] Found ${chats.length} chat(s) for case ${updatedFile.caseId}`);
        
        if (chats.length === 0) {
          console.warn(`[File Processing] No chats found for case ${updatedFile.caseId} - skipping notification`);
        } else {
          const chat = chats[0];
          if (!chat) {
            console.error(`[File Processing] Chat is null or undefined`);
          } else {
            const notificationMessage = `File **${updatedFile.name}** has been processed successfully and is now available for use.`;
            
            console.log(`[File Processing] Creating message in chat ${chat.id}`);
            
            // Create chat message with role 'assistant'
            const chatMessage = await chatMessageRepository.create({
              chatId: chat.id,
              role: 'assistant',
              content: notificationMessage,
            });

            console.log(`[File Processing] Message created successfully: ${chatMessage.id}`);

            // Emit chat message event via WebSocket
            console.log(`[File Processing] Emitting WebSocket event for message ${chatMessage.id}`);
            eventEmitter.emitChatMessageCreated(
              chat.id,
              updatedFile.caseId,
              chatMessage.id,
              chatMessage.role,
              chatMessage.content,
              chatMessage.createdAt.toISOString(),
            );

            console.log(`[File Processing] Notification sent successfully for file ${updatedFile.name}`);
          }
        }
      } catch (notificationError) {
        // Log error but don't fail the file processing
        console.error(`[File Processing] Error sending notification to chat:`, notificationError);
        if (notificationError instanceof Error) {
          console.error(`[File Processing] Error stack:`, notificationError.stack);
        }
        // Don't throw - we want file processing to succeed even if notification fails
      }

      return {
        success: true,
        fileId,
        processedAt: new Date().toISOString(),
      };
    } catch (error) {
      console.error(`[File Processing] Error processing file ${fileId}:`, error);

      // Get file to get caseId
      const file = await fileRepository.findById(fileId);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';

      // Updates status to ERROR
      try {
        await fileRepository.updateProcessingStatus(fileId, {
          status: ProcessingStatus.ERROR,
          error: errorMessage,
        });

        // Emit processing status changed event
        if (file) {
          eventEmitter.emitFileProcessingStatusChanged(
            fileId,
            file.caseId,
            ProcessingStatus.ERROR,
            0,
            errorMessage,
          );
        }
      } catch (updateError) {
        console.error(`[File Processing] Error updating error status:`, updateError);
      }

      throw error;
    }
  },
  {
    connection,
    concurrency: 5, // Processes up to 5 files simultaneously
    limiter: {
      max: 10, // Maximum 10 jobs per period
      duration: 1000, // Period of 1 second
    },
  }
);

// Event listeners for monitoring
fileProcessingWorker.on('completed', (job) => {
  console.log(`[File Processing Worker] Job ${job.id} completed`);
});

fileProcessingWorker.on('failed', (job, err) => {
  console.error(`[File Processing Worker] Job ${job?.id} failed:`, err?.message);
});

fileProcessingWorker.on('error', (err) => {
  console.error('[File Processing Worker] Worker error:', err);
});

