import {
  EventMessage,
  UserMessage,
  useAIChatHistory,
} from '@decipad/react-contexts';
import { useToast } from '@decipad/toast';
import { useCallback } from 'react';
import { useAssistant } from './useAssistant';
import { useAgent } from './useAgent';
import { nanoid } from 'nanoid';

export interface ChatAssistantHelperOptions {
  notebookId: string;
}

export const useChatAssistantHelper = ({
  notebookId,
}: ChatAssistantHelperOptions) => {
  const toast = useToast();

  const addMessage = useAIChatHistory((state) => state.addMessage);

  const handleAddMessage = addMessage(notebookId);

  const { submitChat } = useAgent({
    notebookId,
  });

  const { generateResponse, stopGenerating } = useAssistant({
    notebookId,
  });

  const getChatResponse = useCallback(
    async (userMessage: UserMessage) => {
      try {
        const eventMessage: EventMessage = {
          timestamp: Date.now(),
          status: 'pending',
          type: 'event',
          id: nanoid(),
          events: [],
          replyTo: userMessage.id,
        };

        handleAddMessage(eventMessage);
        await submitChat(userMessage, eventMessage);
      } catch (err) {
        console.error(err);
        toast.error(
          "Couldn't get response from AI assistant. Please try again later."
        );
      }
    },
    [generateResponse, toast]
  );

  return {
    getChatResponse,
    stopGenerating,
  };
};
