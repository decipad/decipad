import {
  ControllerProvider,
  EventMessage,
  UserMessage,
  useAIChatHistory,
  useComputer,
} from '@decipad/react-contexts';
import { useCallback, useContext, useMemo, useRef } from 'react';
import { RequestPayload } from './types';
import { nanoid } from 'nanoid';
import { Action, actions, callAction } from '@decipad/notebook-open-api';
import { EditorController } from '@decipad/notebook-tabs';
import {
  RequiredActionFunctionToolCall,
  RunSubmitToolOutputsParams,
} from 'openai/resources/beta/threads/runs/runs';

type ModelAgentOptions = {
  notebookId: string;
};

type AgentOptions = {
  eventMessage: EventMessage;
  userMessage: UserMessage;
  threadId?: string;
};

export const useAgent = ({ notebookId }: ModelAgentOptions) => {
  const [
    threads,
    addMessage,
    deleteMessage,
    updateEventMessage,
    updateMessageStatus,
    mapThreadToNotebook,
  ] = useAIChatHistory((state) => [
    state.threads,
    state.addMessage,
    state.deleteMessage,
    state.updateEventMessage,
    state.updateMessageStatus,
    state.mapThreadToNotebook,
  ]);

  const handleAddMessage = addMessage(notebookId);
  const handleDeleteMessage = deleteMessage(notebookId);
  const handleUpdateMessageStatus = updateMessageStatus(notebookId);
  const handleUpdateEventMessage = updateEventMessage(notebookId);
  const handleMapThreadToNotebook = mapThreadToNotebook(notebookId);

  const threadId = useMemo(() => threads[notebookId], [threads, notebookId]);

  const computer = useComputer();
  const controller = useContext(ControllerProvider);

  const abortController = useRef(new AbortController());

  const { signal } = abortController.current;

  const stopGenerating = useCallback(() => {
    abortController.current.abort();
    abortController.current = new AbortController();
  }, [abortController]);

  const sendUserMessage = useCallback(
    async (payload: RequestPayload) => {
      const response = await fetch(`/api/ai/chat/${notebookId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal,
      });

      if (response.status !== 200) {
        const err = await response.json();

        throw new Error(err.message);
      }

      const result = await response.json();

      console.log(result);

      if (!result) {
        throw new Error(
          'Response is empty. Likely a timeout error, try again later.'
        );
      }

      return result;
    },
    [notebookId, signal]
  );

  const sendOutputs = useCallback(
    async (
      payload: RunSubmitToolOutputsParams,
      thread: string,
      run: string
    ) => {
      const response = await fetch(`/api/ai/chat/${notebookId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          outputs: payload,
          threadId: thread,
          runId: run,
        }),
        signal,
      });

      if (response.status !== 200) {
        const err = await response.json();

        throw new Error(err.message);
      }

      const result = await response.json();

      console.log(result);

      if (!result) {
        throw new Error(
          'Response is empty. Likely a timeout error, try again later.'
        );
      }

      return result;
    },
    [notebookId, signal]
  );

  const callNotebookActions = useCallback(
    async (
      payload: RequiredActionFunctionToolCall,
      eventMessage: EventMessage
    ) => {
      const { function: func } = payload;
      let args: any = {};

      try {
        args = JSON.parse(func.arguments);
      } catch (err) {
        throw new Error('Could not parse arguments');
      }

      const camelCaseToSentence = (str: string) => {
        const result = str.replace(/([A-Z])/g, ' $1');
        const finalResult = result.charAt(0).toUpperCase() + result.slice(1);
        return finalResult;
      };

      const newEvent = {
        id: nanoid(),
        content: `Called ${camelCaseToSentence(func.name)}`,
      };

      handleUpdateEventMessage(eventMessage.id, newEvent);

      const actionName = func.name as keyof typeof actions;

      const action = actions[actionName] as Action<typeof actionName>;

      if (!action) {
        console.error(`Unknown function ${action}`);
        throw new Error(`Unknown function ${action}`);
      }

      let output: RunSubmitToolOutputsParams.ToolOutput = {
        tool_call_id: payload.id,
        output: '',
      };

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

          console.log(result);
        } catch (err) {
          // eslint-disable-next-line no-console

          console.error(err);
          result = {
            error: (err as Error).message,
          };
        } finally {
          output = {
            tool_call_id: payload.id,
            output: JSON.stringify(result),
          };
        }
      }
      return output;
    },
    [computer, controller, handleUpdateEventMessage]
  );

  const initAgent = useCallback(
    async ({ eventMessage, userMessage }: AgentOptions): Promise<void> => {
      try {
        if (!eventMessage) {
          throw new Error('eventMessage is required');
        }

        const body: RequestPayload = {
          message: {
            role: 'user',
            content: userMessage.content,
          },
          threadId,
        };

        const result = await sendUserMessage(body);

        if (!result) {
          throw new Error('No response from AI assistant');
        }

        if (result.threadId) {
          handleMapThreadToNotebook(result.threadId);
        }

        const getResult = async (result: any, hasEvents?: boolean) => {
          if (result.toolCalls) {
            const calls: RequiredActionFunctionToolCall[] = result.toolCalls;

            const out = calls.map(async (call) => {
              return callNotebookActions(call, eventMessage);
            });

            const outputs = {
              tool_outputs: await Promise.all(out),
            };
            const res = await sendOutputs(
              outputs,
              result.threadId,
              result.runId
            );
            getResult(res, true);
          } else if (result.response) {
            if (!hasEvents) {
              handleDeleteMessage(eventMessage.id);
            } else {
              handleUpdateMessageStatus(eventMessage.id, 'success');
            }

            handleAddMessage({
              type: 'assistant',
              id: nanoid(),
              content: result.response.content[0].text.value,
              status: 'success',
              timestamp: Date.now(),
              replyTo: userMessage.id,
            });
          } else {
            throw new Error('No response from AI assistant');
          }
        };

        getResult(result);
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
      handleAddMessage,
      handleDeleteMessage,
      handleUpdateMessageStatus,
      sendUserMessage,
      sendOutputs,
      callNotebookActions,
      handleMapThreadToNotebook,
      threadId,
    ]
  );

  return {
    initAgent,
    stopGenerating,
  };
};
