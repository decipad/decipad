import { useCallback } from 'react';
import type { ChatCompletionMessage } from 'openai/resources';
import { AiUsage } from '@decipad/interfaces';
import { Message } from '@decipad/react-contexts';
import { mapChatHistoryToGPTChat } from './helpers';
import { OutOfCreditsError } from './OutOfCreditsError';

export interface RemoteAgentParams {
  notebookId: string;
}

export interface RemoteAgentResponse {
  mode: 'conversation' | 'creation' | 'fetch_data';
  message: ChatCompletionMessage;
  usage: AiUsage;
}

export interface UseRemoteAgentResult {
  setMessages: (
    messages: Message[],
    abortSignal: AbortSignal
  ) => Promise<RemoteAgentResponse>;
}

const TOO_MANY_REQUESTS = 429;

export const useRemoteAgent = ({
  notebookId,
}: RemoteAgentParams): UseRemoteAgentResult => {
  return {
    setMessages: useCallback(
      async (messages, abortSignal) => {
        const body = {
          messages: mapChatHistoryToGPTChat(
            messages.filter(
              (m) => !(m.type === 'event' && m.status === 'ui-only-error')
            )
          ),
        };

        const response = await fetch(`/api/ai/chat/${notebookId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
          signal: abortSignal,
        });

        if (response.status === TOO_MANY_REQUESTS) {
          throw new OutOfCreditsError();
        }
        if (response.status !== 200) {
          const err = await response.json();

          throw new Error(err.message);
        }

        return response.json();
      },
      [notebookId]
    ),
  };
};
