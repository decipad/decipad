import { ResponseMessage } from '@decipad/backendtypes';
import stringify from 'json-stringify-safe';
import { useToast } from '@decipad/toast';
import type { ScenarioWithoutId } from '@decipad/backendtypes';
import { useScenarioNavigate } from '@decipad/ui';
import { useCallback, useEffect, useState, useRef } from 'react';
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
  const token = await fetchToken();

  return new WebSocket(serverURL, token);
};

const useScenarios = ({
  connectionState,
  responseListener,
  connection,
}: {
  connectionState: ConnectState;
  responseListener: ReplaySubject<ResponseMessage>;
  connection: WebSocket | undefined;
}) => {
  const [activeScenario, setActiveScenario] = useScenarioNavigate();
  const [scenarios, setScenarios] = useState<Map<string, ScenarioWithoutId>>(
    new Map()
  );
  const [pendingMessage, setPendingMessage] = useState<unknown>();
  const toast = useToast();

  // Receiving messages
  useEffect(() => {
    responseListener.subscribe((message) => {
      switch (message.type) {
        case 'upsert_scenario': {
          setScenarios((scenarios) => {
            const newScenarios = new Map(scenarios);
            message.payload.forEach((scenario: any) => {
              newScenarios.set(scenario.id, scenario);
            });
            return newScenarios;
          });
          if (message.selfCreatedScenario && message.payload.length === 1) {
            setActiveScenario(message.payload[0]!.id);
          }
          break;
        }
        case 'delete_scenario': {
          setScenarios((scenarios) => {
            const newScenarios = new Map(scenarios);
            newScenarios.delete(message.payload);
            return newScenarios;
          });
          break;
        }
      }
    });
  }, [responseListener]);

  // Sending messages
  useEffect(() => {
    if (connectionState !== 'connected' || !pendingMessage) {
      return;
    }
    connection?.send(stringify(pendingMessage));
    setPendingMessage(undefined);
  }, [connectionState, pendingMessage, setPendingMessage]);

  const sendMessage = useCallback(
    (message: any) => {
      setPendingMessage(message);
    },
    [setPendingMessage]
  );

  // Reset active scenario when it's deleted
  useEffect(() => {
    if (activeScenario && !scenarios.has(activeScenario)) {
      setActiveScenario(undefined);
      toast(`Scenario deleted`, 'success');
    }
  }, [activeScenario, scenarios]);

  return {
    sendMessage,
    scenarios,
    activeScenario,
    setActiveScenario,
  };
};

export const useAnnotationsWs = (notebookId: string) => {
  const ws = useRef<WebSocket | undefined>();
  const [connectState, setConnectState] =
    useState<ConnectState>('disconnected');
  const responseListener = useRef(new ReplaySubject<ResponseMessage>());
  // keep track of scenarios
  const scenarios = useScenarios({
    connectionState: connectState,
    responseListener: responseListener.current,
    connection: ws.current,
  });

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
    ...scenarios,
  };
};
