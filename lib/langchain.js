// LangChain context management utilities
export class ConversationContext {
  constructor(maxMessages = 10) {
    this.maxMessages = maxMessages;
  }

  // Format messages for Ollama API
  formatMessages(messages) {
    // Keep only the last N messages to maintain context window
    const recentMessages = messages.slice(-this.maxMessages);
    
    return recentMessages.map(msg => ({
      role: msg.role,
      content: msg.content
    }));
  }

  // Add system prompt for better responses
  addSystemPrompt(messages, systemPrompt = null) {
    const defaultPrompt = "You are a helpful AI assistant. Provide clear, accurate, and concise responses.";
    
    return [
      { role: 'system', content: systemPrompt || defaultPrompt },
      ...messages
    ];
  }

  // Summarize old messages if context gets too long
  async summarizeContext(messages) {
    if (messages.length <= this.maxMessages) {
      return messages;
    }

    // Keep first message (usually contains important context)
    // and last N messages
    const firstMessage = messages[0];
    const recentMessages = messages.slice(-this.maxMessages + 1);

    return [firstMessage, ...recentMessages];
  }

  // Extract conversation summary for thread title
  generateThreadTitle(firstMessage) {
    const content = firstMessage.content;
    const maxLength = 50;
    
    if (content.length <= maxLength) {
      return content;
    }
    
    return content.substring(0, maxLength).trim() + '...';
  }
}

export const conversationContext = new ConversationContext();
