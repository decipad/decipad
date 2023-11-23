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

import { MyEditor } from '@decipad/editor-types';

type ModelAgentOptions = {
  editor: MyEditor;
  notebookId: string;
};

export const useAgent = ({ notebookId, editor }: ModelAgentOptions) => {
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
      eventMessage: EventMessage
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

        const {
          mode,
          message,
        }: { mode: AIMode; message: ChatCompletionMessage } =
          await response.json();

        if (mode === 'create') {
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
              let subEditor = controller.getTabEditorAt(0);

              if (!subEditor) {
                controller.insertTab();
                subEditor = controller.getTabEditorAt(0);
              }

              let result: any;

              try {
                console.log('calling action');

                result = await callAction({
                  editor: controller,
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
            return initAgent(updatedMessages, userMessage, eventMessage);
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
        } else {
          handleDeleteMessage(eventMessage.id);

          const newResponseId = nanoid();
          handleAddMessage({
            type: 'assistant',
            id: newResponseId,
            content: message.content || "Couldn't come up with a response...",
            status: 'success',
            timestamp: Date.now(),
            replyTo: userMessage.id,
          });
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

        // TODO: add this back in
        // if (mode === 'create') {
        //   handleUpdateMessageStatus(eventMessage.id, 'error');
        // }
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
