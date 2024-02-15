import { AnnotationsContext, useNotebookId } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { useContext } from 'react';
import {
  useCreateScenarioMutation,
  useGetNotebookScenariosQuery,
} from '@decipad/graphql-client';
import { useScenarioNavigate } from '../hooks/useScenarioNavigate';

const Scenarios = () => {
  const notebookId = useNotebookId();
  const [, createScenario] = useCreateScenarioMutation();
  const [scenarios] = useGetNotebookScenariosQuery({
    variables: { notebookId },
  });

  const [selectedScenario, setSelectedScenario] = useScenarioNavigate();

  return (
    <div>
      <button
        onClick={() => {
          createScenario({ padId: notebookId });
        }}
      >
        New Scenario
      </button>
      <ul>
        {scenarios.data?.getScenariosByPadId?.map((scenario) => {
          if (!scenario) return null;
          return (
            <li
              style={{
                background: selectedScenario === scenario.id ? 'red' : 'none',
              }}
              onClick={() => {
                setSelectedScenario(scenario.id);
              }}
            >
              {scenario.scenario_name || 'Untitled Scenario'}
            </li>
          );
        })}
      </ul>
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
