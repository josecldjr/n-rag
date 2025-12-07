import { ChatOpenAI } from '@langchain/openai';
import { ChatMessage } from '../entities/chatMessage';
import {
  HumanMessage,
  AIMessage,
  SystemMessage,
  BaseMessage,
} from '@langchain/core/messages';
import { buildSystemPromptWithRAG } from '../prompts/chatPrompts';

export class ChatLLMService {
  private readonly model: ChatOpenAI;

  constructor(apiKey: string) {
    this.model = new ChatOpenAI({
      modelName: 'gpt-4o-mini',
      temperature: 0.7,
      openAIApiKey: apiKey,
    });
  }

  /**
   * Converte mensagens do banco de dados para o formato do LangChain
   */
  private convertToLangChainMessages(messages: ChatMessage[]) {
    return messages.map((msg) => {
      if (msg.role === 'user') {
        return new HumanMessage(msg.content);
      } else if (msg.role === 'assistant') {
        return new AIMessage(msg.content);
      }
      // Fallback para outros tipos de role
      return new HumanMessage(msg.content);
    });
  }

  /**
   * Gera resposta do LLM baseado no histórico de mensagens
   */
  async generateResponse(
    history: ChatMessage[],
    userMessage: string,
    ragContext?: string[],
  ): Promise<string> {
    const langChainMessages: BaseMessage[] = this.convertToLangChainMessages(history);
    
    // Adiciona prompt do sistema com contexto RAG se fornecido
    // Verifica se já existe um SystemMessage para não duplicar
    const hasSystemMessage = langChainMessages.some(
      (msg) => msg instanceof SystemMessage,
    );
    
    if (ragContext && ragContext.length > 0 && !hasSystemMessage) {
      const systemPrompt = buildSystemPromptWithRAG(ragContext);
      langChainMessages.unshift(new SystemMessage(systemPrompt));
    }
    
    // Adiciona a nova mensagem do usuário
    langChainMessages.push(new HumanMessage(userMessage));

    const response = await this.model.invoke(langChainMessages);
    return response.content as string;
  }
}

