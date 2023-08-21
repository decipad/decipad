import { FC, useState } from 'react';
import { notebooks } from '@decipad/routing';
import styled from '@emotion/styled';
import { NotebookSnapshotFragment } from '@decipad/graphql-client';
import { Button, InputField } from '../../atoms';
import { useNavigate } from 'react-router-dom';

interface ScenariosProps {
  readonly scenarios: Array<NotebookSnapshotFragment>;
  readonly notebookId: string;
  readonly onCreateScenario: (name: string) => void;
}

export const Scenarios: FC<ScenariosProps> = ({
  notebookId,
  scenarios,
  onCreateScenario,
}) => {
  const [scenarioName, setScenarioName] = useState('');
  const nav = useNavigate();

  return (
    <ScenarioList>
      <ScenarioCreate>
        Create new scenarios.
        <label>Scenario Name</label>
        <InputField
          value={scenarioName}
          onChange={setScenarioName}
          size="small"
        />
        <Button type="primary" onClick={() => onCreateScenario(scenarioName)}>
          Create
        </Button>
      </ScenarioCreate>
      <ul>
        {scenarios.map((s) => (
          <li key={s.id}>
            <span
              onClick={() => {
                navigator.clipboard.writeText(
                  new URL(
                    notebooks({}).notebook({
                      notebook: {
                        id: notebookId,
                        name: undefined,
                      },
                      scenario: s.id,
                    }).$,
                    window.location.origin
                  ).toString()
                );
              }}
            >
              {s.snapshotName}
            </span>
            <div>
              <Button
                type="primary"
                onClick={() => {
                  nav(`?scenario=${s.id}`);
                }}
              >
                Use
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </ScenarioList>
  );
};

const ScenarioList = styled.div({
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  gap: '16px',

  ul: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },

  li: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  'div:first-of-type': {
    display: 'flex',
    gap: '4px',
  },

  span: {
    cursor: 'pointer',
  },
});

const ScenarioCreate = styled.div({
  display: 'flex',
  flexDirection: 'column',
});
