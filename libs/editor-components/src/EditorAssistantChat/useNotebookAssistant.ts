/* eslint-disable no-console */
import { TOperation } from '@udecode/plate';
import {
  NotebookAssistantEvent,
  NotebookAssistantEventProgress,
} from './useNotebookAssistantTypes';
import { useCallback, useEffect, useRef, useState } from 'react';
import { fetch } from '@decipad/fetch';
import { noop } from '@decipad/utils';
import stringify from 'json-stringify-safe';
import { AssistantMessage, Message } from '@decipad/react-contexts';

export interface UseNotebookAssistantOptions {
  onEvent?: (event: NotebookAssistantEvent) => unknown;
  onProgress?: (
    progress: NotebookAssistantEventProgress,
    elapsed: number
  ) => unknown;
  onPrompt?: (prompt: string) => unknown;
  onOperations: (operations: TOperation[]) => unknown;
  onSummary: (summary: string) => unknown;
  onError: (error: string) => unknown;
}

export interface UseNotebookAssistantResult {
  sendPrompt: (prompt: string, agentMessage: AssistantMessage) => void;
  isGeneratingChanges: boolean;
}

const RECONNECT_MS = 3000;

async function wsAddress(notebookId: string): Promise<string> {
  return `${await (await fetch('/api/ws'))?.text()}?doc=${encodeURIComponent(
    notebookId
  )}&protocol=agent-chat-1`;
}

async function fetchToken(): Promise<string> {
  const resp = await fetch(`/api/auth/token?for=pubsub`);
  if (!resp?.ok) {
    throw new Error(
      `Error fetching token: response code was ${resp.status}: ${
        resp.statusText
      }. response was ${(await resp?.text()) || stringify(resp)}`
    );
  }
  return resp?.text();
}

export const useNotebookAssistant = (
  notebookId: string,
  updateMessage: (message: Message) => unknown,
  {
    onEvent = noop,
    onProgress = noop,
    onPrompt = noop,
    onOperations,
    onSummary,
    onError,
  }: UseNotebookAssistantOptions
): UseNotebookAssistantResult => {
  const [started, setStarted] = useState(false);
  const connecting = useRef(false);
  const connected = useRef(false);
  const disconnecting = useRef(false);
  const disconnected = useRef(false);
  const ws = useRef<WebSocket | undefined>();

  const disconnect = useCallback(() => {
    disconnecting.current = true;
    connecting.current = false;
    try {
      ws.current?.close();
    } catch (err) {
      // don't care
    }
  }, []);

  const stop = useCallback(() => {
    disconnect();
    setStarted(false);
  }, [disconnect]);

  const handleEvent = useCallback(
    (event: NotebookAssistantEvent, elapsed: number) => {
      console.debug('notebook assistant event', event);
      onEvent(event);

      switch (event.type) {
        case 'operations': {
          console.debug('have operations', event.operations);
          onOperations(event.operations);
          break;
        }
        case 'summary': {
          console.debug('have summary', event.summary);
          onSummary(event.summary);
          break;
        }
        case 'progress': {
          onProgress(event, elapsed);
          break;
        }
        case 'error': {
          onError(event.message);
          stop();
          break;
        }
        case 'end': {
          stop();
        }
      }
    },
    [onError, onEvent, onOperations, onProgress, onSummary, stop]
  );

  const handleMessage = useCallback(
    (message: unknown, elapsed: number) => {
      if (typeof message === 'string') {
        try {
          handleEvent(JSON.parse(message), elapsed);
        } catch (err) {
          console.error(err);
          onError('Error parsing message from assistant');
          stop();
        }
      }
    },
    [handleEvent, onError, stop]
  );

  const connect = useCallback(
    (firstMessage?: string) => {
      if (connecting.current || connected.current) {
        return;
      }
      disconnecting.current = false;
      connecting.current = true;
      let lastMessageTime = Date.now();

      (async () => {
        const websocket = new WebSocket(
          await wsAddress(notebookId),
          await fetchToken()
        );

        websocket.addEventListener('error', (ev) => {
          console.error(ev);
          onError('Connection error');
        });

        websocket.addEventListener('message', (ev) => {
          const now = Date.now();
          const elapsed = now - lastMessageTime;

          handleMessage(ev.data, elapsed);
          lastMessageTime = Date.now();
        });

        websocket.addEventListener('close', () => {
          connected.current = false;
          disconnected.current = true;
          stop();
          // eslint-disable-next-line no-console
          console.debug('Connection to assistant closed');
        });

        websocket.addEventListener('open', () => {
          connecting.current = false;
          connected.current = true;
          disconnected.current = false;

          console.debug('Connection to assistant opened');

          if (firstMessage) {
            websocket.send(firstMessage);
          }
        });
        ws.current = websocket;
      })();
    },
    [handleMessage, notebookId, onError, stop]
  );

  const start = useCallback(
    (prompt: string, agentMessage: AssistantMessage) => {
      setStarted(true);
      connect(prompt);
      updateMessage({
        ...agentMessage,
        status: 'success',
        content: 'Started assistant',
      });
      onPrompt(prompt);
      console.debug('sent prompt', prompt);
    },
    [connect, onPrompt, updateMessage]
  );

  useEffect(() => {
    // disconnect or reconnect logic
    if (
      started &&
      !connected.current &&
      !connecting.current &&
      !disconnecting.current
    ) {
      connecting.current = true;
      setTimeout(() => {
        connecting.current = false;
        connect();
      }, RECONNECT_MS);
    }
  }, [started, connect, disconnect]);

  return {
    sendPrompt: start,
    isGeneratingChanges: started,
  };
};
