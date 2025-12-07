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
   * Convert database messages to LangChain format
   */
  private convertToLangChainMessages(messages: ChatMessage[]) {
    return messages.map((msg) => {
      if (msg.role === 'user') {
        return new HumanMessage(msg.content);
      } else if (msg.role === 'assistant') {
        return new AIMessage(msg.content);
      }
      // Fallback for other role types
      return new HumanMessage(msg.content);
    });
  }

  /**
   * Generate LLM response based on message history
   */
  async generateResponse(
    history: ChatMessage[],
    userMessage: string,
    ragContext?: string[],
  ): Promise<string> {
    const langChainMessages: BaseMessage[] = this.convertToLangChainMessages(history);
    
    // Add system prompt with RAG context if provided
    // Check if SystemMessage already exists to avoid duplication
    const hasSystemMessage = langChainMessages.some(
      (msg) => msg instanceof SystemMessage,
    );
    
    if (ragContext && ragContext.length > 0 && !hasSystemMessage) {
      const systemPrompt = buildSystemPromptWithRAG(ragContext);
      langChainMessages.unshift(new SystemMessage(systemPrompt));
    }
    
    // Add the new user message
    langChainMessages.push(new HumanMessage(userMessage));

    const response = await this.model.invoke(langChainMessages);
    return response.content as string;
  }
}

