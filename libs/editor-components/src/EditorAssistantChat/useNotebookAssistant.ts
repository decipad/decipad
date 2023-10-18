import { TOperation } from '@udecode/plate';
import { NotebookAssistantEvent } from './useNotebookAssistantTypes';
import { useCallback, useEffect, useRef, useState } from 'react';
import { fetch } from '@decipad/fetch';
import { getDefined } from '@decipad/utils';

interface UseNotebookAssistantResult {
  latestEvent?: NotebookAssistantEvent;
  latestProgressMessage?: string;
  operations?: TOperation[];
  summary?: string;
  error?: string;
  start: (prompt: string) => void;
}

const RECONNECT_MS = 3000;

async function wsAddress(notebookId: string): Promise<string> {
  return `${await (await fetch('/api/ws'))?.text()}?doc=${encodeURIComponent(
    notebookId
  )}&protocol=agent-chat-1`;
}

export const useNotebookAssistant = (
  notebookId: string
): UseNotebookAssistantResult => {
  const [prompt, setPrompt] = useState<string | undefined>();
  const [started, setStarted] = useState(false);
  const [latestEvent, setLatestEvent] = useState<
    NotebookAssistantEvent | undefined
  >();
  const [latestProgressMessage, setLatestProgressMessage] = useState<
    string | undefined
  >();
  const [operations, setOperations] = useState<TOperation[] | undefined>();
  const [summary, setSummary] = useState<string | undefined>();
  const [error, setError] = useState<Error | undefined>();
  const connecting = useRef(false);
  const connected = useRef(false);
  const ws = useRef<WebSocket | undefined>();

  const handleEvent = useCallback((event: NotebookAssistantEvent) => {
    setLatestEvent(event);

    switch (event.type) {
      case 'operations': {
        setOperations(event.operations);
        break;
      }
      case 'summary': {
        setSummary(event.summary);
        break;
      }
      case 'progress': {
        setLatestProgressMessage(event.message);
        break;
      }
    }
  }, []);

  const handleMessage = useCallback(
    (message: unknown) => {
      if (typeof message === 'string') {
        try {
          handleEvent(JSON.parse(message));
        } catch (err) {
          console.error(err);
          setError(new Error('Error parsing message from assistant'));
        }
      }
    },
    [handleEvent]
  );

  const disconnect = useCallback(() => {
    ws.current?.close();
  }, []);

  const connect = useCallback(() => {
    if (connecting.current || connected.current) {
      return;
    }
    connecting.current = true;
    (async () => {
      const websocket = new WebSocket(await wsAddress(notebookId));

      websocket.addEventListener('error', (ev) => {
        console.error(ev);
        setError(new Error(`Connection error`));
      });

      websocket.addEventListener('message', (ev) => {
        handleMessage(ev.data);
        setError(new Error(`Connection error`));
      });

      websocket.addEventListener('close', () => {
        connected.current = false;
        // eslint-disable-next-line no-console
        console.debug('Connection to assistant closed');
      });

      websocket.addEventListener('open', () => {
        connecting.current = false;
        connected.current = true;
        // eslint-disable-next-line no-console
        console.debug('Connection to assistant opened');

        websocket.send(getDefined(prompt));
      });
      ws.current = websocket;
    })();
  }, [handleMessage, notebookId, prompt]);

  useEffect(() => {
    // disconnect or reconnect logic
    if (started && operations != null && summary != null) {
      disconnect();
    } else if (started && !connected.current && !connecting.current) {
      connecting.current = true;
      setTimeout(() => {
        connecting.current = false;
        connect();
      }, RECONNECT_MS);
    }
  }, [started, connect, disconnect, operations, summary]);

  const start = useCallback((newPrompt: string) => {
    setOperations(undefined);
    setSummary(undefined);
    setPrompt(newPrompt);
    setStarted(true);
  }, []);

  return {
    latestEvent,
    latestProgressMessage,
    operations,
    summary,
    error: error?.message,
    start,
  };
};
