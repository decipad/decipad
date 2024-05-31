import { ResponseMessage } from '@decipad/backendtypes';
import stringify from 'json-stringify-safe';
import { useEffect, useRef, useState } from 'react';
import { ReplaySubject } from 'rxjs';

type ConnectState = 'disconnected' | 'connecting' | 'connected';

let wsAddressCache: string | undefined;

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

const wsAddress = async (): Promise<string> => {
  if (!wsAddressCache) {
    const res = await fetch('/api/ws');
    wsAddressCache = await res.text();
  }
  return wsAddressCache;
};

const maybeFetchWsAddress = async (notebookId: string): Promise<string> =>
  `${await wsAddress()}?doc=${encodeURIComponent(
    notebookId
  )}&protocol=sync-scenarios-1`;

const connect = async (notebookId: string) => {
  const serverURL = await maybeFetchWsAddress(notebookId);
  console.log('serverURL', serverURL);
  const token = await fetchToken();
  console.log('token', token);

  return new WebSocket(serverURL, token);
};

export const useAnnotationsWs = (notebookId: string) => {
  const ws = useRef<WebSocket | undefined>();
  const [connectState, setConnectState] =
    useState<ConnectState>('disconnected');
  const responseListener = useRef(new ReplaySubject<ResponseMessage>());

  // connect and disconnect
  useEffect(() => {
    let websocket: WebSocket | undefined;
    if (connectState !== 'disconnected' || ws.current) {
      return;
    }
    (async () => {
      try {
        setConnectState('connecting');
        websocket = await connect(notebookId);

        websocket.addEventListener('open', () => {
          setConnectState('connected');
        });

        websocket.addEventListener('message', (event: MessageEvent) => {
          console.log('Received scenarios message!', event);
          let message: ResponseMessage;
          try {
            const untypedMessage = JSON.parse(event.data);
            console.log('parsed JSON', untypedMessage);
            message = ResponseMessage.parse(untypedMessage);
          } catch (e) {
            console.error('Error parsing scenarios message', e);
            return;
          }
          responseListener.current.next(message);
        });

        websocket.addEventListener('close', () => {
          ws.current = undefined;
          console.log('websocket closed');
          setConnectState('disconnected');
        });

        ws.current = websocket;
      } catch (err) {
        console.error('Error connecting to sueggestions', err);
        setConnectState('disconnected');
      }
    })();
  }, [connectState, notebookId]);

  return {
    connectionState: connectState,
    responseListener: responseListener.current,
    connection: ws.current,
  };
};
