/* eslint-disable complexity */
import type {
  EventMessage,
  Message,
  UserMessage,
} from '@decipad/react-contexts';
import { useAIChatHistory, useResourceUsage } from '@decipad/react-contexts';
import * as Sentry from '@sentry/react';
import { useCallback, useRef } from 'react';

import { nanoid } from 'nanoid';

import { useActiveEditor, useComputer } from '@decipad/editor-hooks';
import * as Y from 'yjs';
import type {
  Action,
  GenericSummaryResult,
  NotebookError,
} from '@decipad/notebook-open-api';
import { actions, callAction } from '@decipad/notebook-open-api';
import type { EditorController } from '@decipad/notebook-tabs';
import { parseIntegration } from './parseIntegration';
import { objectToHumanReadableString } from './helpers';
import { useRemoteAgent } from './useRemoteAgent';
import { useNotebookWithIdState } from '@decipad/notebook-state';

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
  const controller = useNotebookWithIdState((s) => s.controller);
  const subEditor = useActiveEditor();

  const { ai } = useResourceUsage();

  const abortController = useRef(new AbortController());

  const { signal } = abortController.current;

  const stopGenerating = useCallback(() => {
    abortController.current.abort();
    abortController.current = new AbortController();
  }, [abortController]);

  const remoteAgent = useRemoteAgent({ notebookId });

  const submitChat = useCallback(
    // eslint-disable-next-line complexity
    async (
      messages: Message[],
      userMessage: UserMessage,
      eventMessage: EventMessage,
      forceMode?: 'creation' | 'conversation',
      consecutiveErrors = 0
    ): Promise<void> => {
      let errorCount = consecutiveErrors;

      try {
        let remoteUpdates: string | undefined;
        if (controller && (controller as any).sharedType?.doc) {
          const update = Y.encodeStateAsUpdate(
            (controller as any).sharedType.doc
          );
          remoteUpdates = Buffer.from(update).toString('base64');
        }

        const { mode, usage, message } = await remoteAgent.setMessage(
          {
            forceMode,
            messages,
            remoteUpdates,
          },
          signal
        );
        ai.updateUsage({ usage });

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

            let newEventMessage = eventMessage;
            let newMessages = messages;

            if (!action) {
              console.error(`Unknown function ${action}`);
              throw new Error(`Unknown function ${action}`);
            }

            if (controller) {
              if (!subEditor) {
                throw new Error('Could not get sub editor');
              }

              try {
                const result = await callAction({
                  editor: controller as EditorController,
                  subEditor,
                  computer,
                  action,
                  params,
                });

                const newEvent = {
                  id: nanoid(),
                  content:
                    'notebookErrors' in result
                      ? (result.result as GenericSummaryResult).summary ||
                        // Fallback summary for better UX
                        'Updated notebook data'
                      : (result as GenericSummaryResult).summary ||
                        // Fallback summary for better UX
                        'Updated notebook data',
                  function_call: functionCall,
                  result: `${objectToHumanReadableString(result)}`,
                };

                if (
                  'notebookErrors' in result &&
                  (result.notebookErrors as Array<NotebookError>).length > 0
                ) {
                  errorCount += 1;
                } else {
                  errorCount = 0;
                }

                handleAddEventToMessage(eventMessage.id, newEvent);

                newEventMessage = {
                  ...eventMessage,
                  events: [...(newEventMessage.events || []), newEvent],
                };

                newMessages = messages.map((m) => {
                  if (m.id === eventMessage.id && m.type === 'event') {
                    return newEventMessage;
                  }
                  return m;
                });
              } catch (err) {
                console.error(err);

                const newEvent = {
                  id: nanoid(),
                  content: `Error: ${(err as Error).message}`,
                  uiContent: `${(err as Error).message}`,
                  function_call: functionCall,
                  result: JSON.stringify(err),
                };

                handleAddEventToMessage(eventMessage.id, newEvent);

                newEventMessage = {
                  ...eventMessage,
                  events: [...(newEventMessage.events || []), newEvent],
                };

                newMessages = messages.map((m) => {
                  if (m.id === eventMessage.id && m.type === 'event') {
                    return newEventMessage;
                  }
                  return m;
                });
              }
            }
            // Recursively call the agent again until we get a response without a function call
            return submitChat(
              newMessages,
              userMessage,
              newEventMessage,
              errorCount === 3 ? 'conversation' : 'creation',
              errorCount
            );
          }
          handleUpdateMessageStatus(eventMessage.id, 'success');
          if (message.content) {
            try {
              const { answer, suggestions } = JSON.parse(message.content);

              handleAddMessage({
                type: 'assistant',
                id: nanoid(),
                content: answer,
                suggestions,
                timestamp: Date.now(),
                replyTo: userMessage.id,
                status: 'success',
              });
            } catch (err) {
              // Try to extract the answer from the message when AI hallucinates
              // and returns invalid JSON
              const findAnswer = message.content.match(/"answer":\s*"(.*?)"/);

              if (findAnswer) {
                const answerString = findAnswer[1].replace(/\\n/g, '\n');

                handleAddMessage({
                  type: 'assistant',
                  id: nanoid(),
                  content: answerString,
                  timestamp: Date.now(),
                  replyTo: userMessage.id,
                  status: 'success',
                });
              } else {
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
          }
        }
        if (mode === 'conversation') {
          handleDeleteMessage(eventMessage.id);

          if (message.content) {
            try {
              const { answer, suggestions } = JSON.parse(message.content);

              handleAddMessage({
                type: 'assistant',
                id: nanoid(),
                content: answer,
                suggestions,
                timestamp: Date.now(),
                replyTo: userMessage.id,
                status: 'success',
              });
            } catch (err) {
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

        // We show a different error message if the user has ran out of AI credits
        if (err instanceof DOMException && err.name === 'QuotaExceededError') {
          handleDeleteMessage(eventMessage.id);
          handleAddMessage({
            type: 'event',
            id: nanoid(),
            content: 'No credits left. Buy more to continue',
            timestamp: Date.now(),
            replyTo: userMessage.id,
            status: 'ui-only-error',
          });
          return;
        }

        if (err instanceof DOMException && err.name === 'AbortError') {
          if (eventMessage.events && eventMessage.events.length > 0) {
            handleUpdateMessageStatus(eventMessage.id, 'error');
            handleAddMessage({
              type: 'event',
              id: nanoid(),
              content: `Cancelled by user.`,
              timestamp: Date.now(),
              replyTo: userMessage.id,
              status: 'error',
            });
            return;
          }
          handleDeleteMessage(eventMessage.id);
          handleDeleteMessage(userMessage.id);
          return;
        }

        if (eventMessage.events && eventMessage.events.length > 0) {
          handleUpdateMessageStatus(eventMessage.id, 'error');
        } else {
          handleDeleteMessage(eventMessage.id);
        }
        Sentry.captureException(err, {
          level: 'error',
        });
        handleAddMessage({
          type: 'event',
          id: nanoid(),
          content: `Error: ${(err as Error).message}`,
          uiContent:
            'We encountered an error on our end. Please feel free to retry, or use the chat icon to submit an error to our dev team.',
          timestamp: Date.now(),
          replyTo: userMessage.id,
          status: 'error',
        });
      }
    },
    [
      remoteAgent,
      signal,
      ai,
      handleUpdateMessageStatus,
      controller,
      subEditor,
      computer,
      handleAddEventToMessage,
      handleAddMessage,
      handleDeleteMessage,
    ]
  );

  return {
    submitChat,
    stopGenerating,
  };
};
