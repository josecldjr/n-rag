import { inject, injectable } from 'inversify';
import { ChatMessage } from '../../entities/chatMessage';
import { ChatRepository } from '../../repositories/chatRepository';
import { ChatMessageRepository } from '../../repositories/chatMessageRepository';
import { ChatLLMService } from '../../services/chatLLMService';
import { searchRelevantDocuments } from '../../services/ragSearchService';
import { EventEmitterService } from '../../services/eventEmitterService';
import { TYPES } from '../../container/types';

export interface SendChatMessageInput {
  chatId: string;
  content: string;
}

export interface SendChatMessageOutput {
  userMessage: ChatMessage;
  assistantMessage: ChatMessage;
}

@injectable()
export class SendChatMessageUseCase {
  private readonly llmService: ChatLLMService;

  constructor(
    @inject(TYPES.ChatRepository)
    private readonly chatRepository: ChatRepository,
    @inject(TYPES.ChatMessageRepository)
    private readonly chatMessageRepository: ChatMessageRepository,
    @inject(TYPES.EventEmitterService)
    private readonly eventEmitterService: EventEmitterService,
  ) {
    // Initialize LLM service with environment API key
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is not configured');
    }
    this.llmService = new ChatLLMService(apiKey);
  }

  async execute(input: SendChatMessageInput): Promise<SendChatMessageOutput> {
    const { chatId, content } = input;

    // Check if chat exists
    const chat = await this.chatRepository.findById(chatId);
    if (!chat) {
      throw new Error('Chat not found');
    }

    // Fetch chat message history
    const history = await this.chatMessageRepository.findAllByChat(chatId);

    // Search relevant documents using RAG
    const ragMatches = await searchRelevantDocuments(content, chat.caseId);
    
    // Extract document content for context
    const ragContext = ragMatches.map((match) => {
      const pageInfo = match.page !== null ? ` (Page ${match.page})` : '';
      const sourceInfo = `[${match.sourceType}]`;
      return `${sourceInfo} File: ${match.fileName}${pageInfo}\nContent: ${match.content}`;
    });

    // Persist user message
    const userMessage = await this.chatMessageRepository.create({
      chatId,
      role: 'user',
      content,
    });

    // Emit user message event via websocket
    this.eventEmitterService.emitChatMessageCreated(
      chatId,
      chat.caseId,
      userMessage.id,
      userMessage.role,
      userMessage.content,
      userMessage.createdAt.toISOString(),
    );

    let assistantMessage: ChatMessage;

    try {
      // Generate LLM response based on history + new message + RAG context
      const assistantContent = await this.llmService.generateResponse(
        history,
        content,
        ragContext,
      );

      // Persist assistant response
      assistantMessage = await this.chatMessageRepository.create({
        chatId,
        role: 'assistant',
        content: assistantContent,
      });

      // Emit assistant message event via websocket
      this.eventEmitterService.emitChatMessageCreated(
        chatId,
        chat.caseId,
        assistantMessage.id,
        assistantMessage.role,
        assistantMessage.content,
        assistantMessage.createdAt.toISOString(),
      );
    } catch (error) {
      // Emit error event for assistant message failure
      this.eventEmitterService.emitChatMessageError(
        chatId,
        chat.caseId,
        userMessage.id,
        'assistant',
        error instanceof Error ? error.message : 'Unknown error occurred',
      );
      throw error;
    }

    return {
      userMessage,
      assistantMessage,
    };
  }
}

