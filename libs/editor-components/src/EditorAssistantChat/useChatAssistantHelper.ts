import {
  AIMode,
  EventMessage,
  Message,
  UserMessage,
  useAIChatHistory,
} from '@decipad/react-contexts';
import { useToast } from '@decipad/toast';
import { useCallback } from 'react';
import { EditorController } from '@decipad/notebook-tabs';
import { useModelAgent } from './useModelAgent';
import { useConversationAgent } from './useConversationAgent';
import { useAssistAgent } from './useAssistAgent';
import { nanoid } from 'nanoid';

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

  const addMessage = useAIChatHistory((state) => state.addMessage);

  const handleAddMessage = addMessage(notebookId);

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
      command: AIMode = 'ask'
    ) => {
      try {
        if (command === 'create') {
          const eventMessage: EventMessage = {
            timestamp: Date.now(),
            status: 'pending',
            type: 'event',
            id: nanoid(),
            events: [],
            replyTo: userMessage.id,
          };

          handleAddMessage(eventMessage);
          await initCreateAgent(
            [...messages, eventMessage],
            userMessage,
            eventMessage
          );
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
    [
      initAssistAgent,
      initConversationAgent,
      initCreateAgent,
      toast,
      handleAddMessage,
    ]
  );

  return {
    getChatAgentResponse,
  };
};
