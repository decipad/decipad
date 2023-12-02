import {
  Message,
  UserMessage,
  useAIChatHistory,
} from '@decipad/react-contexts';
import { useToast } from '@decipad/toast';
import { useCallback } from 'react';
import { useAssistant } from './useAssistant';

export interface ChatAssistantHelperOptions {
  notebookId: string;
}

export const useChatAssistantHelper = ({
  notebookId,
}: ChatAssistantHelperOptions) => {
  const toast = useToast();

  const addMessage = useAIChatHistory((state) => state.addMessage);

  const handleAddMessage = addMessage(notebookId);

  // const { initAgent } = useAgent({
  //   notebookId,
  // });

  const { generateResponse, stopGenerating } = useAssistant({
    notebookId,
  });

  const getChatAgentResponse = useCallback(
    async (messages: Message[], userMessage: UserMessage) => {
      try {
        // const eventMessage: EventMessage = {
        //   timestamp: Date.now(),
        //   status: 'pending',
        //   type: 'event',
        //   id: nanoid(),
        //   events: [],
        //   replyTo: userMessage.id,
        // };

        // handleAddMessage(eventMessage);
        await generateResponse(userMessage);
        // await initAgent({ eventMessage, userMessage });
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
    getChatAgentResponse,
    stopGenerating,
  };
};
