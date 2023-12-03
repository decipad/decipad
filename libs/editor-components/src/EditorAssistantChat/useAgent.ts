import {
  ControllerProvider,
  EventMessage,
  Message,
  UserMessage,
  useAIChatHistory,
  useAiUsage,
  useComputer,
} from '@decipad/react-contexts';
import { useCallback, useContext, useMemo, useRef } from 'react';

import { ChatCompletionMessage } from 'openai/resources';
import { nanoid } from 'nanoid';
import { humanizeFunctionName, mapChatHistoryToGPTChat } from './helpers';
import {
  addCalculation,
  addParagraph,
  addTable,
  addVariable,
  turnVarToInputWidget,
  turnVarToSlider,
  uploadFileByUrl,
} from './notebook-mutations';
import { MyEditor } from '@decipad/editor-types';
import { RemoteComputer } from '@decipad/remote-computer';
import { AiUsage } from '@decipad/interfaces';
import { Action, actions, callAction } from '@decipad/notebook-open-api';
import { EditorController } from '@decipad/notebook-tabs';

type AgentParams = {
  notebookId: string;
};

export const useAgent = ({ notebookId }: AgentParams) => {
  const [
    chats,
    addMessage,
    deleteMessage,
    addEventToMessage,
    updateMessageStatus,
  ] = useAIChatHistory((state) => [
    state.chats,
    state.addMessage,
    state.deleteMessage,
    state.addEventToMessage,
    state.updateMessageStatus,
  ]);

  const handleAddMessage = addMessage(notebookId);
  const handleDeleteMessage = deleteMessage(notebookId);
  const handleUpdateMessageStatus = updateMessageStatus(notebookId);
  const handleAddEventToMessage = addEventToMessage(notebookId);

  const messages = useMemo(() => chats[notebookId] || [], [chats, notebookId]);

  const computer = useComputer();
  const controller = useContext(ControllerProvider);

  const { updateUsage } = useAiUsage();

  const abortController = useRef(new AbortController());

  const { signal } = abortController.current;

  const stopGenerating = useCallback(() => {
    abortController.current.abort();
    abortController.current = new AbortController();
  }, [abortController]);

  const submitChat = useCallback(
    async (
      userMessage: UserMessage,
      eventMessage: EventMessage
    ): Promise<void> => {
      try {
        const body = {
          messages: mapChatHistoryToGPTChat(messages),
        };

        console.table(body.messages);

        const response = await fetch(`/api/ai/chat/${notebookId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
          signal,
        });

        if (response.status !== 200) {
          const err = await response.json();

          throw new Error(err.message);
        }

        const {
          mode,
          message,
          usage,
        }: {
          mode: 'conversation' | 'creation';
          message: ChatCompletionMessage;
          usage: AiUsage;
        } = await response.json();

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

            const newEvent = {
              id: nanoid(),
              content: humanizeFunctionName(functionCall.name),
              function_call: functionCall,
            };

            handleAddEventToMessage(eventMessage.id, newEvent);

            const actionName = functionCall.name as keyof typeof actions;

            const action = actions[actionName] as Action<typeof actionName>;

            if (!action) {
              console.error(`Unknown function ${action}`);
              throw new Error(`Unknown function ${action}`);
            }

            if (controller) {
              const subEditor = controller.getTabEditorAt(0);

              if (!subEditor) {
                throw new Error('Could not get sub editor');
              }

              let result: any;

              try {
                result = await callAction({
                  editor: controller as EditorController,
                  subEditor,
                  computer,
                  action,
                  params,
                });
              } catch (err) {
                console.error(err);
                result = {
                  error: (err as Error).message,
                };
              } finally {
                console.log('result', result);
              }
            }
            // Recursively call the agent again until we get a response without a function call
            return submitChat(userMessage, eventMessage);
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
        } else {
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
      computer,
      controller,
      handleAddEventToMessage,
      handleAddMessage,
      handleDeleteMessage,
      handleUpdateMessageStatus,
      messages,
      notebookId,
      updateUsage,
      signal,
    ]
  );

  return {
    submitChat,
    stopGenerating,
  };
};
