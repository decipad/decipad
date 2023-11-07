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

type AssistAgentOptions = {
  notebookId: string;
  sendPrompt: (prompt: string) => unknown;
};

export const useAssistAgent = ({
  notebookId,
  sendPrompt,
}: AssistAgentOptions) => {
  const aiConfig = useAISettings((state) => state.aiConfig);

  const addMessage = useAIChatHistory((state) => state.addMessage);

  const handleAddMessage = addMessage(notebookId);

  const agentConfig = aiConfig.assistMode;

  const initAssistAgent = useCallback(
    async (messages: Message[], userMessage: UserMessage) => {
      const body: AgentAPIPayload = {
        messages: messages.map((message) => {
          const { id: _id, replyTo: _replyTo, type: _type, ...rest } = message;
          return rest;
        }),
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
        role: 'assistant',
        id: nanoid(),
        content: 'All done! What else can I help you with?',
        type: 'message',
        replyTo: userMessage.id,
      });

      if (message.content) {
        sendPrompt(message.content);
      }
    },
    [agentConfig, notebookId, sendPrompt, handleAddMessage]
  );

  return {
    initAssistAgent,
  };
};
