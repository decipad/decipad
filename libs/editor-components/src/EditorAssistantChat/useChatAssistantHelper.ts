import {
  AIMode,
  AssistantMessage,
  Message,
  UserMessage,
} from '@decipad/react-contexts';
import { useToast } from '@decipad/toast';
import { useCallback } from 'react';
import { EditorController } from '@decipad/notebook-tabs';
import { useModelAgent } from './useModelAgent';
import { useConversationAgent } from './useConversationAgent';
import { useAssistAgent } from './useAssistAgent';

export interface ChatAssistantHelperOptions {
  notebookId: string;
  sendPrompt: (prompt: string) => unknown;
  controller: EditorController;
}

export const useChatAssistantHelper = ({
  notebookId,
  sendPrompt,
  controller,
}: ChatAssistantHelperOptions) => {
  const toast = useToast();

  const { initCreateAgent } = useModelAgent({
    notebookId,
    controller,
  });

  const { initConversationAgent } = useConversationAgent({
    notebookId,
  });

  const { initAssistAgent } = useAssistAgent({
    notebookId,
    sendPrompt,
  });

  const getChatAgentResponse = useCallback(
    async (
      messages: Message[],
      userMessage: UserMessage,
      agentMessage: AssistantMessage,
      command: AIMode = 'ask'
    ) => {
      try {
        if (command === 'create') {
          await initCreateAgent(messages, userMessage);
        }
        if (command === 'ask') {
          await initConversationAgent(messages, userMessage);
        }
        if (command === 'assist') {
          await initAssistAgent(messages, userMessage);
        }
      } catch (err) {
        console.error(err);
        toast.error(
          "Couldn't get response from AI assistant. Please try again later."
        );
      }
    },
    [initAssistAgent, initConversationAgent, initCreateAgent, toast]
  );

  return {
    getChatAgentResponse,
  };
};
