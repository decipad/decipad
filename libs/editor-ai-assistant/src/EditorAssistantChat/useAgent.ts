import {
  ControllerProvider,
  EventMessage,
  Message,
  UserMessage,
  useAIChatHistory,
  useAiUsage,
  useComputer,
} from '@decipad/react-contexts';
import { useCallback, useContext, useRef } from 'react';

import { nanoid } from 'nanoid';

import {
  Action,
  CallActionResult,
  actions,
  callAction,
} from '@decipad/notebook-open-api';
import { EditorController } from '@decipad/notebook-tabs';
import { parseIntegration } from '@decipad/utils';
import { useRemoteAgent } from './useRemoteAgent';

type AgentParams = {
  notebookId: string;
};

export const useAgent = ({ notebookId }: AgentParams) => {
  const [addMessage, deleteMessage, addEventToMessage, updateMessageStatus] =
    useAIChatHistory((state) => [
      state.addMessage,
      state.deleteMessage,
      state.addEventToMessage,
      state.updateMessageStatus,
    ]);

  const handleAddMessage = addMessage(notebookId);
  const handleDeleteMessage = deleteMessage(notebookId);
  const handleUpdateMessageStatus = updateMessageStatus(notebookId);
  const handleAddEventToMessage = addEventToMessage(notebookId);

  const computer = useComputer();
  const controller = useContext(ControllerProvider);

  const { updateUsage } = useAiUsage();

  const abortController = useRef(new AbortController());

  const { signal } = abortController.current;

  const stopGenerating = useCallback(() => {
    abortController.current.abort();
    abortController.current = new AbortController();
  }, [abortController]);

  const remoteAgent = useRemoteAgent({ notebookId });

  const submitChat = useCallback(
    async (
      messages: Message[],
      userMessage: UserMessage,
      eventMessage: EventMessage
    ): Promise<void> => {
      try {
        const { mode, usage, message } = await remoteAgent.setMessages(
          messages,
          signal
        );
        updateUsage(usage);

        if (mode === 'creation') {
          if (message.function_call) {
            const { function_call: functionCall } = message;

            let params: any = {};

            try {
              params = JSON.parse(functionCall.arguments);
            } catch (err) {
              throw new Error('Could not parse arguments');
            }

            const actionName = functionCall.name as keyof typeof actions;

            const action = actions[actionName] as Action<typeof actionName>;

            let newMessages = messages;

            if (!action) {
              console.error(`Unknown function ${action}`);
              throw new Error(`Unknown function ${action}`);
            }

            if (controller) {
              const subEditor = controller.getTabEditorAt(0);

              if (!subEditor) {
                throw new Error('Could not get sub editor');
              }

              try {
                const results = await callAction({
                  editor: controller as EditorController,
                  subEditor,
                  computer,
                  action,
                  params,
                });

                const newEvent = {
                  id: nanoid(),
                  content:
                    // Sorry, I have no clue how to deal with this type
                    (results as CallActionResult<any>).result?.summary ||
                    'Invoked action',
                  function_call: functionCall,
                };

                handleAddEventToMessage(eventMessage.id, newEvent);

                newMessages = messages.map((msg) => {
                  if (msg.id === eventMessage.id && msg.type === 'event') {
                    return {
                      ...msg,
                      events: [...(msg.events || []), newEvent],
                    };
                  }
                  return msg;
                });
              } catch (err) {
                console.error(err);

                const newEvent = {
                  id: nanoid(),
                  content: `Error: ${(err as Error).message}`,
                  function_call: functionCall,
                };

                handleAddEventToMessage(eventMessage.id, newEvent);

                newMessages = messages.map((msg) => {
                  if (msg.id === eventMessage.id && msg.type === 'event') {
                    return {
                      ...msg,
                      events: [...(msg.events || []), newEvent],
                    };
                  }
                  return msg;
                });
              }
            }
            // Recursively call the agent again until we get a response without a function call
            return submitChat(newMessages, userMessage, eventMessage);
          }
          handleUpdateMessageStatus(eventMessage.id, 'success');
          if (message.content) {
            handleAddMessage({
              type: 'assistant',
              id: nanoid(),
              content: message.content,
              timestamp: Date.now(),
              replyTo: userMessage.id,
              status: 'success',
            });
          }
        }
        if (mode === 'conversation') {
          handleDeleteMessage(eventMessage.id);

          if (message.content) {
            handleAddMessage({
              type: 'assistant',
              id: nanoid(),
              content: message.content,
              timestamp: Date.now(),
              replyTo: userMessage.id,
              status: 'success',
            });
          }
        }

        if (mode === 'fetch_data') {
          handleDeleteMessage(eventMessage.id);

          if (!message.content) {
            throw new Error('Empty response from AI');
          }

          const parsed = await parseIntegration(message.content);

          if (message.content) {
            handleAddMessage({
              type: 'assistant',
              id: nanoid(),
              content: message.content,
              timestamp: Date.now(),
              replyTo: userMessage.id,
              status: 'success',
              ...(parsed ? { integrationData: parsed } : {}),
            });
          }
        }
      } catch (err) {
        console.error(err);
        handleDeleteMessage(eventMessage.id);
        handleAddMessage({
          type: 'event',
          id: nanoid(),
          content: `Error: ${(err as Error).message}`,
          timestamp: Date.now(),
          replyTo: userMessage.id,
          status: 'error',
        });
      }
    },
    [
      remoteAgent,
      signal,
      updateUsage,
      controller,
      computer,
      handleAddEventToMessage,
      handleAddMessage,
      handleDeleteMessage,
      handleUpdateMessageStatus,
    ]
  );

  return {
    submitChat,
    stopGenerating,
  };
};
