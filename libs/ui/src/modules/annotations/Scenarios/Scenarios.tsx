import stringify from 'json-stringify-safe';
import { ScenariosArray } from '@decipad/react-contexts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useDeleteScenarioMutation } from '@decipad/graphql-client';
import { Button, cssVarHex, useScenarioNavigate } from '@decipad/ui';
import { useCreateScenarioMutation } from '@decipad/graphql-client';
import { CreateScenarioMessage, Message } from './validators';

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

const useWebsocket = (notebookId: string) => {
  const ws = useRef<WebSocket | undefined>();
  const [connectState, setConnectState] =
    useState<ConnectState>('disconnected');
  // const responseListener = useRef(new Subject<unknown>());
  const [pendingMessage, setPendingMessage] = useState<unknown>();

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
          console.log('websocket opened');
          setConnectState('connected');
        });

        websocket.addEventListener('message', (event: MessageEvent) => {
          console.log('Received scenarios message!');
          console.log(event);
        });

        websocket.addEventListener('close', () => {
          ws.current = undefined;
          console.log('websocket closed');
          setConnectState('disconnected');
        });

        ws.current = websocket;
      } catch (err) {
        console.error('Error connecting to sueggestions', err);
        // setConnectState('disconnected');
      }
    })();
  }, [connectState, notebookId]);

  useEffect(() => {
    if (connectState !== 'connected' || !pendingMessage) {
      return;
    }
    ws.current?.send(stringify(pendingMessage));
    setPendingMessage(undefined);
  }, [pendingMessage, setPendingMessage]);

  const sendMessage = useCallback(
    (message: any) => {
      setPendingMessage(message);
    },
    [setPendingMessage]
  );

  return {
    connectionState: connectState,
    sendMessage,
  };
};

export const ScenarioPicker = ({
  padId,
  scenarios,
}: {
  padId: string;
  scenarios: ScenariosArray;
}) => {
  const [activeScenario, setActiveScenario] = useScenarioNavigate();
  const prevScenario = useRef(activeScenario);
  const [newScenario, createScenario] = useCreateScenarioMutation();
  const [deleted, deleteScenario] = useDeleteScenarioMutation();

  const { connectionState, sendMessage } = useWebsocket(padId);
  console.log('connectionState', connectionState);

  useEffect(() => {
    setActiveScenario(undefined);
  }, [deleted]);

  useEffect(() => {
    const newScenarioId = newScenario.data?.createScenario?.id;
    if (!newScenarioId) {
      return;
    }
    if (activeScenario === newScenarioId) {
      return;
    }
    prevScenario.current = newScenarioId;

    setActiveScenario(newScenarioId);
  }, [newScenario]);

  return (
    <div
      css={{
        position: 'absolute',
        background: cssVarHex('backgroundHeavy'),
        zIndex: 1000,
        padding: 20,
        borderRadius: 5,
        width: '100%',
        table: {
          width: '100%',
        },
        input: {
          background: 'none',
        },
      }}
    >
      <div
        css={{
          display: 'flex',
          columnGap: '8px',
          alignItems: 'stretch',
          marginBottom: 8,
        }}
      >
        <h2 css={{ display: 'flex', alignItems: 'center' }}>Scenario</h2>
        <select
          value={activeScenario || 'none'}
          onChange={(e) => {
            setActiveScenario(
              e.target.value === 'none' ? undefined : e.target.value
            );
          }}
        >
          <option value="none">Select a scenario</option>
          {scenarios.map((scenario) => {
            if (!scenario) {
              return null;
            }
            return (
              <option key={scenario.id} value={scenario.id}>
                {scenario.name || 'Unnamed scenario'}
              </option>
            );
          })}
        </select>

        {activeScenario && (
          <Button
            onClick={() => {
              deleteScenario({ scenarioId: activeScenario });
            }}
            type="primary"
          >
            Delete
          </Button>
        )}
      </div>

      <Button
        onClick={() => {
          sendMessage({
            type: 'create_scenario',
          } as CreateScenarioMessage);
        }}
        type="primary"
      >
        New Scenario
      </Button>
    </div>
  );
};
