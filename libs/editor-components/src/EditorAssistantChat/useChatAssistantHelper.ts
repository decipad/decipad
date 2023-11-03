import {
  Message,
  UserMessage,
  AssistantMessage,
  useAIChatHistory,
} from '@decipad/react-contexts';
import { useToast } from '@decipad/toast';
import { nanoid } from 'nanoid';
import { useCallback, useState } from 'react';
import { asyncSafeJs } from './useWorker';
import { ErrorMessageType, ResultMessageType } from '@decipad/safejs';
import { compileJS } from './compileJS';

const parseFunctionCallMessageArgs = (
  m: AssistantMessage
): AssistantMessage => {
  if ('function_call' in m) {
    return {
      ...m,
      function_call: {
        ...m.function_call,
        arguments: JSON.parse(m.function_call.arguments as any as string),
      },
    };
  } else {
    return m;
  }
};

const extractEndingJSCodeBlock = (markdownString: string): string | null => {
  const trimmedString = markdownString.trim();
  const regex = /```javascript([\s\S]+?)```$/;
  const match = regex.exec(trimmedString);
  return match ? match[1].trim() : null;
};

export interface ChatAssistantHelperOptions {
  chatId: string;
  addMessage: (message: Message) => unknown;
  updateLatestAssistantMessage: (message: Partial<AssistantMessage>) => unknown;
  setLatestAssistantMessage: (message: AssistantMessage) => unknown;
  setGettingChangesToastId: (toastId: string) => unknown;
  sendPrompt: (prompt: string) => unknown;
}

export interface ChatAssistantHelperResult {
  newUserMessage: (
    allMessages: Message[],
    message: Message,
    files: File[]
  ) => void;
  submitFeedback: (rating: 'like' | 'dislike') => (message: string) => void;
}

export const useChatAssistantHelper = ({
  chatId,
  addMessage,
  setLatestAssistantMessage,
  updateLatestAssistantMessage,
  setGettingChangesToastId,
  sendPrompt,
}: ChatAssistantHelperOptions): ChatAssistantHelperResult => {
  const toast = useToast();
  const [feedback, clearFeedback] = useAIChatHistory((state) => [
    state.feedback,
    state.clearFeedback,
  ]);
  const [vars, setVars] = useState({});

  const submitFeedback = useCallback(
    (rating: 'like' | 'dislike') => async (message: string) => {
      try {
        const response = await fetch('/api/ai/feedback', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            rating,
            message,
            feedback,
          }),
        });

        if (response.status !== 200) {
          const err = await response.json();
          throw new Error(err.message);
        }

        toast.success('Feedback sent');
      } catch (error) {
        console.error(error);
        toast.error('Failed to send feedback');
      } finally {
        clearFeedback();
      }
    },
    [feedback, clearFeedback, toast]
  );

  const getNextMessage = useCallback(
    async (messages: Message[]): Promise<Message> => {
      const response = await fetch(`/api/ai/chat/${chatId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(
          messages.map((message) => {
            const {
              id: _id,
              replyTo: _replyTo,
              status: _status,
              ...rest
            } = message;

            return rest;
          })
        ),
      });

      if (response.status !== 200) {
        const err = await response.json();

        if (err.name === 'Error') {
          throw new Error(err.message);
        }
      }

      const chatAssistantResponse: Message = await response.json();
      return chatAssistantResponse;
    },
    [chatId]
  );

  const newUserMessage = useCallback(
    async (messages: Message[], m: Message, files: File[]) => {
      try {
        const loopMessages: Message[] = [];

        do {
          // set response to pending
          const pendingResponse: AssistantMessage = {
            content: 'Generating response...',
            role: 'assistant',
            status: 'pending',
            id: nanoid(),
            replyTo: m.id,
          };
          addMessage(pendingResponse);
          // not sure this is needed
          setLatestAssistantMessage(pendingResponse);
          // get a response
          const chatAssistantResponse = await getNextMessage([
            ...messages,
            ...loopMessages,
          ]);
          loopMessages.push(chatAssistantResponse);
          // set message to response
          const { content } = chatAssistantResponse;
          updateLatestAssistantMessage({
            content: content,
            status: 'success',
          });
          // check message for JS
          const js = extractEndingJSCodeBlock(content as string);
          // if no JS then break
          if (!js) break;
          // run JS
          let res: ResultMessageType | ErrorMessageType;
          const compiled = await compileJS(js, files, vars);
          res = await asyncSafeJs(compiled);
          console.log(res);
          // send user result message
          const resultMessage: UserMessage = {
            role: 'user',
            id: nanoid(),
            content: `${res.logs.map((l) => `console.log: ${l}`).join('\n')}

${typeof res.result === 'string' ? 'Result' : 'Error'}: ${
              typeof res.result === 'string'
                ? JSON.stringify(JSON.parse(res.result))
                : res.result.message
            }`,
          };
          addMessage(resultMessage);
          // go back to start
        } while (true);

        // const observationResponse = (await getNextMessage(
        //   latestMessages
        // )) as AssistantMessage;
        // // Message will be empty if it's happy with the answer
        // if (observationResponse.content?.trim()) {
        //   addMessage({ ...observationResponse, status: 'success' });
        // }
        // return;
      } catch (err) {
        console.error(err);
        updateLatestAssistantMessage({
          content: 'Error generating response',
          status: 'error',
        });
        toast.error(
          "Couldn't get response from AI assistant. Please try again later."
        );
      }
    },
    [
      addMessage,
      chatId,
      sendPrompt,
      setGettingChangesToastId,
      setLatestAssistantMessage,
      toast,
      updateLatestAssistantMessage,
    ]
  );

  return {
    newUserMessage,
    submitFeedback,
  };
};
