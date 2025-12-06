import { ChatOpenAI } from '@langchain/openai';
import { ChatMessage } from '../entities/chatMessage';
import { HumanMessage, AIMessage } from '@langchain/core/messages';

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
  async generateResponse(history: ChatMessage[], userMessage: string): Promise<string> {
    const langChainMessages = this.convertToLangChainMessages(history);
    
    // Adiciona a nova mensagem do usuário
    langChainMessages.push(new HumanMessage(userMessage));

    const response = await this.model.invoke(langChainMessages);
    return response.content as string;
  }
}

