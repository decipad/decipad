import {
  AIMode,
  Message,
  UserMessage,
  useAISettings,
} from '@decipad/react-contexts';
import { useCallback } from 'react';
import { AgentAPIPayload, ModePossibility } from './types';
import { ChatCompletionMessage } from 'openai/resources';
import { mapChatHistoryToGPTChat } from './helpers';

type AutoAgentOptions = {
  notebookId: string;
};

export const useAutoAgent = ({ notebookId }: AutoAgentOptions) => {
  const [aiConfig] = useAISettings((state) => [state.aiConfig]);

  const agentConfig = aiConfig.autoMode;

  const initAutoAgent = useCallback(
    async (messages: Message[], userMessage: UserMessage) => {
      const body: AgentAPIPayload = {
        messages: mapChatHistoryToGPTChat(messages),
        agent: 'auto',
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

        throw new Error(err.message);
      }

      const message: ChatCompletionMessage = await response.json();

      const parsedContent: ModePossibility = JSON.parse(
        message.content || '{}'
      );

      let newMode: AIMode = 'ask';

      if (parsedContent.conversation >= 0.5) {
        newMode = 'ask';
      } else if (parsedContent.modelling >= 0.5) {
        newMode = 'create';
      } else {
        newMode = 'ask';
      }

      return newMode;
    },
    [agentConfig, notebookId]
  );

  return {
    initAutoAgent,
  };
};
