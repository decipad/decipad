import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ChatCompletionMessage,
  ChatCompletionMessageParam,
} from 'openai/resources';
import { AiUsage } from '@decipad/interfaces';
import { Message } from '@decipad/react-contexts';
import { mapChatHistoryToGPTChat } from './helpers';
import { connect } from './connect';
import { Subject } from 'rxjs';
import stringify from 'json-stringify-safe';
import { Payload } from '@hapi/boom';

export interface RemoteAgentParams {
  notebookId: string;
}

export interface RemoteAgentResponse {
  mode: 'conversation' | 'creation' | 'fetch_data';
  message: ChatCompletionMessage;
  usage: AiUsage;
}

type ConnectState = 'disconnected' | 'connecting' | 'connected';

export interface UseRemoteAgentResult {
  setMessages: (
    messages: Message[],
    abortSignal: AbortSignal
  ) => Promise<RemoteAgentResponse>;
  connectionState: ConnectState;
}

const IDLE_TIMEOUT_MS = 120_000; // 2 minutes

export const useRemoteAgent = ({
  notebookId,
}: RemoteAgentParams): UseRemoteAgentResult => {
  const ws = useRef<WebSocket | undefined>();
  const [connectState, setConnectState] =
    useState<ConnectState>('disconnected');
  const responseListener = useRef(new Subject<RemoteAgentResponse | Payload>());
  const [pendingMessages, setPendingMessages] = useState<
    ChatCompletionMessageParam[] | undefined
  >();

  // connect and disconnect
  useEffect(() => {
    let websocket: WebSocket | undefined;
    (async () => {
      if (connectState === 'disconnected' && !ws.current && pendingMessages) {
        try {
          setConnectState('connecting');
          websocket = await connect(notebookId);

          websocket.addEventListener('open', () => {
            setConnectState('connected');
          });

          websocket.addEventListener('close', () => {
            ws.current = undefined;
            setConnectState('disconnected');
          });

          websocket.addEventListener('message', (event: MessageEvent) => {
            const { data } = event;
            const messageString =
              typeof data === 'string'
                ? data
                : Buffer.from(data).toString('utf-8');
            responseListener.current.next(JSON.parse(messageString));
          });

          websocket.addEventListener('error', (event) => {
            console.error('Error on websocket', event);
          });

          ws.current = websocket;
        } catch (err) {
          console.error('Error connecting', err);
          setConnectState('disconnected');
        }
      }
    })();
  }, [connectState, notebookId, pendingMessages]);

  // send messages
  useEffect(() => {
    if (connectState === 'connected' && pendingMessages) {
      ws.current?.send(
        stringify({
          messages: pendingMessages,
        })
      );
      setPendingMessages(undefined);
    }
  }, [connectState, pendingMessages]);

  // close connection on idle
  useEffect(() => {
    const timeout = setTimeout(() => {
      ws.current?.close();
    }, IDLE_TIMEOUT_MS);
    return () => {
      clearTimeout(timeout);
    };
  }, [pendingMessages]);

  return {
    connectionState: connectState,
    setMessages: useCallback(async (_messages, abortSignal) => {
      const messages = mapChatHistoryToGPTChat(
        _messages.filter(
          (m) => !(m.type === 'event' && m.status === 'ui-only-error')
        )
      );
      setPendingMessages(messages);

      const onAbort = () => {
        abortSignal.removeEventListener('abort', onAbort);
        ws.current?.close();
      };

      abortSignal.addEventListener('abort', onAbort);
      return new Promise((resolve, reject) => {
        const sub = responseListener.current.subscribe((response) => {
          sub.unsubscribe();
          if ((response as Payload).error) {
            reject(new Error((response as Payload).message));
          } else {
            resolve(response as RemoteAgentResponse);
          }
        });
      });
    }, []),
  };
};
