import { inject, injectable } from 'inversify';
import { ChatMessage } from '../../entities/chatMessage';
import { ChatRepository } from '../../repositories/chatRepository';
import { ChatMessageRepository } from '../../repositories/chatMessageRepository';
import { ChatLLMService } from '../../services/chatLLMService';
import { searchRelevantDocuments } from '../../services/ragSearchService';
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
  ) {
    // Inicializa o serviço LLM com a API key do ambiente
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY não está configurada');
    }
    this.llmService = new ChatLLMService(apiKey);
  }

  async execute(input: SendChatMessageInput): Promise<SendChatMessageOutput> {
    const { chatId, content } = input;

    // Verifica se o chat existe
    const chat = await this.chatRepository.findById(chatId);
    if (!chat) {
      throw new Error('Chat não encontrado');
    }

    // Busca o histórico de mensagens do chat
    const history = await this.chatMessageRepository.findAllByChat(chatId);

    // Busca documentos relevantes usando RAG
    const ragMatches = await searchRelevantDocuments(content, chat.caseId);
    
    // Extrai conteúdo dos documentos para contexto
    const ragContext = ragMatches.map((match) => {
      const pageInfo = match.page !== null ? ` (Página ${match.page})` : '';
      const sourceInfo = `[${match.sourceType}]`;
      return `${sourceInfo} Arquivo: ${match.fileName}${pageInfo}\nConteúdo: ${match.content}`;
    });

    // Persiste a mensagem do usuário
    const userMessage = await this.chatMessageRepository.create({
      chatId,
      role: 'user',
      content,
    });

    // Gera resposta do LLM baseado no histórico + nova mensagem + contexto RAG
    const assistantContent = await this.llmService.generateResponse(
      history,
      content,
      ragContext,
    );

    // Persiste a resposta do assistente
    const assistantMessage = await this.chatMessageRepository.create({
      chatId,
      role: 'assistant',
      content: assistantContent,
    });

    return {
      userMessage,
      assistantMessage,
    };
  }
}

