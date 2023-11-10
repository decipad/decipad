import {
  Message,
  UserMessage,
  useAIChatHistory,
  useAISettings,
} from '@decipad/react-contexts';
import { useCallback } from 'react';
import { AgentAPIPayload } from './types';
import { ChatCompletionMessage } from 'openai/resources';
import { nanoid } from 'nanoid';
import { mapChatHistoryToGPTChat } from './helpers';

type ConversationAgentOptions = {
  notebookId: string;
};

export const useConversationAgent = ({
  notebookId,
}: ConversationAgentOptions) => {
  const aiConfig = useAISettings((state) => state.aiConfig);

  const addMessage = useAIChatHistory((state) => state.addMessage);

  const handleAddMessage = addMessage(notebookId);

  const agentConfig = aiConfig.askMode;

  const initConversationAgent = useCallback(
    async (messages: Message[], userMessage: UserMessage) => {
      const body: AgentAPIPayload = {
        messages: mapChatHistoryToGPTChat(messages),
        agent: 'ask',
        config: agentConfig,
      };

      const response = await fetch(`/api/ai/chat/${notebookId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (response.status !== 200) {
        const err = await response.json();

        if (err.name === 'Error') {
          throw new Error(err.message);
        }
      }

      const message: ChatCompletionMessage = await response.json();

      handleAddMessage({
        type: 'assistant',
        id: nanoid(),
        content: message.content,
        status: 'success',
        timestamp: Date.now(),
        replyTo: userMessage.id,
      });
    },
    [agentConfig, handleAddMessage, notebookId]
  );

  return {
    initConversationAgent,
  };
};
