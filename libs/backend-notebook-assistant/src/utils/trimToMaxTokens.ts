import { GPTTokens, type supportModelType, type MessageItem } from 'gpt-tokens';
import { ChatCompletionMessage } from 'openai/resources/chat';

export const trimToMaxTokens = (
  model: string,
  message: ChatCompletionMessage,
  maxTokens: number
): ChatCompletionMessage => {
  const gptTokens = new GPTTokens({
    model: model as supportModelType,
    messages: [message as MessageItem],
  });

  if (message.content && gptTokens.usedTokens > maxTokens) {
    // eslint-disable-next-line no-param-reassign
    message.content = message.content.slice(0, -1);
    return trimToMaxTokens(model, message, maxTokens);
  }
  return message;
};
