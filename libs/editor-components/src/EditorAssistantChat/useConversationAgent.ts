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

  const [addMessage, updateMessageContent, updateMessageStatus] =
    useAIChatHistory((state) => [
      state.addMessage,
      state.updateMessageContent,
      state.updateMessageStatus,
    ]);

  const handleAddMessage = addMessage(notebookId);
  const handleUpdateMessageStatus = updateMessageStatus(notebookId);
  const handleUpdateMessageContent = updateMessageContent(notebookId);

  const agentConfig = aiConfig.askMode;

  const initConversationAgent = useCallback(
    async (messages: Message[], userMessage: UserMessage) => {
      const newResponseId = nanoid();
      handleAddMessage({
        type: 'assistant',
        id: newResponseId,
        content: null,
        status: 'pending',
        timestamp: Date.now(),
        replyTo: userMessage.id,
      });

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

      handleUpdateMessageContent(
        newResponseId,
        message.content || 'No response'
      );
      handleUpdateMessageStatus(newResponseId, 'success');
    },
    [
      agentConfig,
      handleAddMessage,
      handleUpdateMessageContent,
      handleUpdateMessageStatus,
      notebookId,
    ]
  );

  return {
    initConversationAgent,
  };
};
