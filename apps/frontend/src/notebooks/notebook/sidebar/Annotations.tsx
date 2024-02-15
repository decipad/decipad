import { AnnotationsContext } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { useContext } from 'react';
import {
  useCreateScenarioMutation,
  useGetNotebookScenariosQuery,
} from '@decipad/graphql-client';
import { useScenarioNavigate } from '../hooks/useScenarioNavigate';
import { useToast } from '@decipad/toast';
import { Button } from '@decipad/ui';
import { notebooks, useRouteParams } from '@decipad/routing';

const selectContainerStyles = css({
  display: 'grid',
  gridTemplateColumns: '1fr auto',
  gap: '10px',
  marginTop: 10,
});

const Scenarios = () => {
  const padId = useRouteParams(notebooks({}).notebook).notebook.id;
  const [, createScenario] = useCreateScenarioMutation();
  const [scenarios] = useGetNotebookScenariosQuery({
    variables: { padId },
  });
  const toast = useToast();

  const [selectedScenario, setSelectedScenario] = useScenarioNavigate();

  return (
    <div css={selectContainerStyles}>
      <select
        value={selectedScenario}
        onChange={(e) => setSelectedScenario(e.target.value || undefined)}
      >
        <option value="">No Scenario</option>
        {scenarios.data?.getScenariosByPadId?.map((scenario) => {
          if (!scenario) return null;
          return (
            <option value={scenario.id}>
              {scenario.scenario_name || 'Untitled Scenario'}
            </option>
          );
        })}
      </select>
      <Button
        onClick={async () => {
          const scenario = await createScenario({ padId });
          if (scenario.data?.createScenario) {
            setSelectedScenario(scenario.data?.createScenario.id);
          } else {
            toast.error('Failed to create scenario');
          }
        }}
      >
        New Scenario
      </Button>
    </div>
  );
};

const containerStyles = css({
  width: '100%',
  position: 'relative',
});

const Annotations = () => {
  const ctx = useContext(AnnotationsContext);

  return (
    <div css={containerStyles} id="annotations-container">
      <Scenarios></Scenarios>
      {/* Annotations are rendered by DraggableBlock, and they get their data from a provider in Notebook */}
      {(!ctx || ctx.annotations.length === 0) && (
        <div
          css={css`
            padding: 16px;
            text-align: center;
          `}
        >
          This document doesn't have any comments or suggestions yet.
        </div>
      )}
    </div>
  );
};

export default Annotations;
