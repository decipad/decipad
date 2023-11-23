import {
  ControllerProvider,
  EventMessage,
  Message,
  UserMessage,
  useAIChatHistory,
  useComputer,
} from '@decipad/react-contexts';
import { useCallback, useContext } from 'react';
import { AIMode, AgentAPIPayload } from './types';
import { ChatCompletionMessage } from 'openai/resources';
import { nanoid } from 'nanoid';
import { humanizeFunctionName, mapChatHistoryToGPTChat } from './helpers';
import { Action, actions, callAction } from '@decipad/notebook-open-api';
import { EditorController } from '@decipad/notebook-tabs';

type ModelAgentOptions = {
  notebookId: string;
};

export const useAgent = ({ notebookId }: ModelAgentOptions) => {
  const [addMessage, deleteMessage, updateEventMessage, updateMessageStatus] =
    useAIChatHistory((state) => [
      state.addMessage,
      state.deleteMessage,
      state.updateEventMessage,
      state.updateMessageStatus,
    ]);

  const handleAddMessage = addMessage(notebookId);
  const handleDeleteMessage = deleteMessage(notebookId);
  const handleUpdateMessageStatus = updateMessageStatus(notebookId);
  const handleUpdateEventMessage = updateEventMessage(notebookId);

  const computer = useComputer();
  const controller = useContext(ControllerProvider);

  const initAgent = useCallback(
    async (
      messages: Message[],
      userMessage: UserMessage,
      eventMessage: EventMessage,
      forceMode?: AIMode
    ): Promise<void> => {
      try {
        const body: AgentAPIPayload = {
          messages: mapChatHistoryToGPTChat(messages),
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

        const result = await response.json();

        if (!result) {
          throw new Error(
            'Response is empty. Likely a timeout error, try again later.'
          );
        }

        const {
          mode,
          message,
        }: { mode: AIMode; message: ChatCompletionMessage } = result;

        const useMode = forceMode || mode;

        if (useMode === 'create') {
          if (message.function_call) {
            const { function_call: functionCall } = message;

            let args: any = {};

            try {
              args = JSON.parse(functionCall.arguments);
            } catch (err) {
              throw new Error('Could not parse arguments');
            }

            const newEvent = {
              id: nanoid(),
              content: humanizeFunctionName(functionCall.name),
              function_call: functionCall,
            };

            handleUpdateEventMessage(eventMessage.id, newEvent);

            const actionName = functionCall.name as keyof typeof actions;

            const action = actions[actionName] as Action<typeof actionName>;

            if (!action) {
              console.error(`Unknown function ${action}`);
              throw new Error(`Unknown function ${action}`);
            }

            if (!action.validateParams(args)) {
              console.error('invalid parameters');
              throw new Error('invalid parameters');
            }

            let updatedMessages: Message[] = [];

            if (controller) {
              const subEditor = controller.getTabEditorAt(0);

              if (!subEditor) {
                throw new Error('Could not get sub editor');
              }

              let result: any;

              try {
                console.log('calling action');
                console.log(action);
                console.log(args);

                result = await callAction({
                  editor: controller as EditorController,
                  subEditor,
                  computer,
                  action,
                  params: args,
                });
                console.log('action finished');

                const anotherEvent = {
                  id: nanoid(),
                  content: JSON.stringify(result),
                };

                updatedMessages = messages.map((msg) => {
                  if (msg.id === eventMessage.id && msg.type === 'event') {
                    return {
                      ...msg,
                      events: [...(msg.events || []), newEvent, anotherEvent],
                    };
                  }
                  return msg;
                });
                console.log(result);
              } catch (err) {
                // eslint-disable-next-line no-console

                console.error(err);
                throw new Error(err.message);
              } finally {
                console.log(result);
              }
            }

            // Recursively call the agent again until we get a response without a function call
            return initAgent(
              updatedMessages,
              userMessage,
              eventMessage,
              'create'
            );
          }
          handleUpdateMessageStatus(eventMessage.id, 'success');
          handleAddMessage({
            type: 'assistant',
            id: nanoid(),
            content: message.content || 'All done! What else can I help with?',
            timestamp: Date.now(),
            replyTo: userMessage.id,
            status: 'success',
          });
        } else if (message.content) {
          handleDeleteMessage(eventMessage.id);

          handleAddMessage({
            type: 'assistant',
            id: nanoid(),
            content: message.content,
            status: 'success',
            timestamp: Date.now(),
            replyTo: userMessage.id,
          });
        } else {
          throw new Error('No response from AI assistant');
        }
      } catch (err) {
        console.error(err);
        handleUpdateMessageStatus(eventMessage.id, 'error');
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
      computer,
      controller,
      handleAddMessage,
      handleUpdateEventMessage,
      handleUpdateMessageStatus,
      notebookId,
      handleDeleteMessage,
    ]
  );

  return {
    initAgent,
  };
};
