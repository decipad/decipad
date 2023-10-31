import {
  Message,
  UserMessage,
  AssistantMessage,
  useAIChatHistory,
} from '@decipad/react-contexts';
import { useToast } from '@decipad/toast';
import { nanoid } from 'nanoid';
import { parse } from 'path';
import { useCallback } from 'react';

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

export interface ChatAssistantHelperOptions {
  chatId: string;
  addMessage: (message: Message) => unknown;
  updateLatestAssistantMessage: (message: Partial<AssistantMessage>) => unknown;
  setLatestAssistantMessage: (message: AssistantMessage) => unknown;
  setGettingChangesToastId: (toastId: string) => unknown;
  sendPrompt: (prompt: string) => unknown;
}

export interface ChatAssistantHelperResult {
  newUserMessage: (allMessages: Message[], message: Message) => void;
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

            return 'function_call' in rest
              ? {
                  ...rest,
                  function_call: {
                    ...rest.function_call,
                    arguments: JSON.stringify(rest.function_call.arguments),
                  },
                }
              : rest;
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
      return 'function_call' in chatAssistantResponse
        ? parseFunctionCallMessageArgs(chatAssistantResponse)
        : chatAssistantResponse;
    },
    [chatId]
  );

  const newUserMessage = useCallback(
    async (messages: Message[], m: Message) => {
      const newResponse: AssistantMessage = {
        content: 'Generating response...',
        role: 'assistant',
        status: 'pending',
        id: nanoid(),
        replyTo: m.id,
      };
      addMessage(newResponse);
      setLatestAssistantMessage(newResponse);

      const chatAssistantResponse = await getNextMessage(messages);

      try {
        if (!('function_call' in chatAssistantResponse)) {
          updateLatestAssistantMessage({
            content: chatAssistantResponse.content,
            status: 'success',
          });
          return;
        }

        let latestMessages: Message[] = [...messages, chatAssistantResponse];
        let cont = true;
        updateLatestAssistantMessage({
          content: '',
          status: 'success',
        });
        do {
          const latestResponse = latestMessages[latestMessages.length - 1];
          addMessage(latestResponse);

          // handle case where last message has 'role' == function

          if (!('function_call' in latestResponse)) {
            break;
          }
          const { name, arguments: args } = latestResponse.function_call;
          switch (name) {
            case 'analysis': {
              console.log('analysis', messages);
              // resubmit
              const codeResponse = await getNextMessage(latestMessages);
              latestMessages.push(codeResponse);
              break;
            }
            case 'run_js_code': {
              console.log('run code', messages);
              // run the code
              cont = false;
              // add user message with addMessage
              // send code to ChatGPT as a function
              break;
            }
            case 'observation': {
              console.log('observation', messages);
              if (latestResponse.function_call.arguments.finished !== true) {
                cont = false;
              }
              // start over again
              const promptResponse = await getNextMessage(latestMessages);
              latestMessages.push(promptResponse);
              break;
            }
          }
        } while (cont);

        // sendPrompt((m as UserMessage).content);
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
