import stringify from 'json-stringify-safe';
import { useAnnotations } from '@decipad/react-contexts';
import { useToast } from '@decipad/toast';
import type {
  CreateScenarioMessage,
  ScenarioWithoutId,
} from '@decipad/backendtypes';
import { Button, cssVarHex, useScenarioNavigate } from '@decipad/ui';
import { useCallback, useEffect, useState } from 'react';

const useScenarios = () => {
  const { connectionState, responseListener, connection } = useAnnotations();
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

export const ScenarioPicker = () => {
  const { sendMessage, scenarios, activeScenario, setActiveScenario } =
    useScenarios();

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
          {Array.from(scenarios.entries()).map(([id, scenario]) => {
            if (!scenario) {
              return null;
            }
            return (
              <option key={id} value={id}>
                {scenario.name || 'Unnamed scenario'}
              </option>
            );
          })}
        </select>

        {activeScenario && (
          <Button
            onClick={() => {
              sendMessage({
                type: 'delete_scenario',
                payload: activeScenario,
              });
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
