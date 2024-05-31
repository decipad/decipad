import { useAnnotations } from '@decipad/react-contexts';
import type { CreateScenarioMessage } from '@decipad/backendtypes';
import { Button, cssVarHex } from '@decipad/ui';

export const ScenarioPicker = () => {
  const { sendMessage, scenarios, activeScenario, setActiveScenario } =
    useAnnotations();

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
