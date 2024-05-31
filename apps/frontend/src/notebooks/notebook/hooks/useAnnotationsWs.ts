import { ResponseMessage } from '@decipad/backendtypes';
import stringify from 'json-stringify-safe';
import { useToast } from '@decipad/toast';
import type {
  RequestMessage,
  ScenarioWithoutId,
  CreateSugestionReq,
} from '@decipad/backendtypes';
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

// TODO move sendMessage into useAnnotationsWs; move toast, delete logic etc. into scenarios component.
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

  // Reset active scenario when it's deleted
  useEffect(() => {
    if (activeScenario && !scenarios.has(activeScenario)) {
      setActiveScenario(undefined);
      toast(`Scenario deleted`, 'success');
    }
  }, [activeScenario, scenarios]);

  return {
    scenarios,
    activeScenario,
    setActiveScenario,
  };
};

const useSuggestions = ({
  responseListener,
  connection,
}: {
  responseListener: ReplaySubject<ResponseMessage>;
  connection: WebSocket | undefined;
}) => {
  const [scenario] = useScenarioNavigate();
  const [pendingMessage, setPendingMessage] = useState<CreateSugestionReq>();
  const [suggestions, setSuggestions] = useState<
    Map<
      string,
      Map<
        string,
        {
          value: string;
          blockId: string;
          scenarioId: string;
        }
      >
    >
  >(new Map());

  // Receive messages
  useEffect(() => {
    const subscription = responseListener.subscribe((message) => {
      console.log('MESSAGE', message);
      switch (message.type) {
        case 'upsert_suggestion': {
          console.log('upsert_suggestion', message);
          message.payload.forEach((suggestion) => {
            const { scenarioId, blockId, value } = suggestion;
            setSuggestions((suggestions) => {
              const newSuggestions = new Map(suggestions);
              const scenarioSuggestions =
                newSuggestions.get(scenarioId) || new Map();
              scenarioSuggestions.set(blockId, { value, blockId, scenarioId });
              newSuggestions.set(scenarioId, scenarioSuggestions);
              return newSuggestions;
            });
          });
          break;
        }
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [responseListener]);

  useEffect(() => {
    if (pendingMessage == null) {
      return;
    }
    connection?.send(stringify(pendingMessage));
    setPendingMessage(undefined);
  }, [pendingMessage]);

  // I have no idea why I have to do this, but for some reason scenario doesn't get
  // updated inside sendMessage even when you put it in the dependency array.
  const scenarioRef = useRef(scenario);
  useEffect(() => {
    scenarioRef.current = scenario;
  }, [scenario]);

  return { suggestions };
};

export const useAnnotationsWs = (notebookId: string) => {
  const ws = useRef<WebSocket | undefined>();
  const [connectionState, setConnectionState] =
    useState<ConnectState>('disconnected');
  const responseListener = useRef(new ReplaySubject<ResponseMessage>());
  const [pendingMessage, setPendingMessage] = useState<unknown>();

  // Sending messages
  useEffect(() => {
    if (connectionState !== 'connected' || !pendingMessage) {
      return;
    }
    ws.current?.send(stringify(pendingMessage));
    setPendingMessage(undefined);
  }, [connectionState, pendingMessage, setPendingMessage]);

  const sendMessage = useCallback(
    (message: RequestMessage) => {
      setPendingMessage(message);
    },
    [setPendingMessage]
  );

  // connect and disconnect
  useEffect(() => {
    let websocket: WebSocket | undefined;
    if (connectionState !== 'disconnected' || ws.current) {
      return;
    }
    (async () => {
      try {
        setConnectionState('connecting');
        websocket = await connect(notebookId);

        websocket.addEventListener('open', () => {
          setConnectionState('connected');
        });

        websocket.addEventListener('message', (event: MessageEvent) => {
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
          setConnectionState('disconnected');
        });

        ws.current = websocket;
      } catch (err) {
        console.error('Error connecting to sueggestions', err);
        setConnectionState('disconnected');
      }
    })();
  }, [connectionState, notebookId]);

  // keep track of scenarios
  const scenarios = useScenarios({
    connectionState: connectionState,
    responseListener: responseListener.current,
    connection: ws.current,
  });

  const { suggestions } = useSuggestions({
    responseListener: responseListener.current,
    connection: ws.current,
  });
  console.log(suggestions);

  return {
    connectionState,
    responseListener: responseListener.current,
    connection: ws.current,
    ...scenarios,
    suggestions,
    sendMessage,
  };
};
