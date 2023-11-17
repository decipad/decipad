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

import { nanoid } from 'nanoid';
import { useAutoAgent } from './useAutoAgent';

export interface ChatAssistantHelperOptions {
  notebookId: string;
  controller: EditorController;
}

export const useChatAssistantHelper = ({
  notebookId,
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

  const { initAutoAgent } = useAutoAgent({
    notebookId,
  });

  const getChatAgentResponse = useCallback(
    async (
      messages: Message[],
      userMessage: UserMessage,
      command: AIMode = 'auto'
    ) => {
      try {
        if (command === 'auto') {
          const newMode = await initAutoAgent(messages, userMessage);
          await getChatAgentResponse(messages, userMessage, newMode);
        }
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
          const eventMessage: EventMessage = {
            timestamp: Date.now(),
            content: 'Generating response...',
            status: 'pending',
            type: 'event',
            id: nanoid(),
            replyTo: userMessage.id,
          };

          handleAddMessage(eventMessage);
          await initConversationAgent(
            [...messages, eventMessage],
            userMessage,
            eventMessage
          );
        }
      } catch (err) {
        console.error(err);
        toast.error(
          "Couldn't get response from AI assistant. Please try again later."
        );
      }
    },
    [
      initConversationAgent,
      initCreateAgent,
      initAutoAgent,
      toast,
      handleAddMessage,
    ]
  );

  return {
    getChatAgentResponse,
  };
};
