import { FC, useState } from 'react';
import { notebooks } from '@decipad/routing';
import styled from '@emotion/styled';
import { NotebookSnapshotFragment } from '@decipad/graphql-client';
import { Button, InputField } from '../../atoms';
import { useNavigate } from 'react-router-dom';
import { Plus } from '../../icons';
import { css } from '@emotion/react';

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
      <div>
        <InputField
          value={scenarioName}
          onChange={setScenarioName}
          size="smallfull"
          placeholder="Scenario name"
        />
        <Button
          type="minimal"
          onClick={() => onCreateScenario(scenarioName)}
          styles={buttonWrapper}
        >
          <TextWithIcon>
            <Plus variant="black" />
            <span>Save scenario</span>
          </TextWithIcon>
        </Button>
      </div>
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

const TextWithIcon = styled.div({
  whiteSpace: 'nowrap',

  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '4px',
  lineHeight: 'normal',

  svg: {
    height: '1.231em',
    width: '1.231em',
  },
});

const ScenarioList = styled.div({
  width: '100%',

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
});

const buttonWrapper = css({
  marginTop: '10px',
  paddingLeft: '0'
  paddingRight: '0'
});
