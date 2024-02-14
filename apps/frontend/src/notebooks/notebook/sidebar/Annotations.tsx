import { AnnotationsContext, useNotebookId } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { useCallback, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  useCreateScenarioMutation,
  useGetNotebookScenariosQuery,
} from '@decipad/graphql-client';
import { notebooks, useRouteParams } from '@decipad/routing';

const Scenarios = () => {
  const notebookId = useNotebookId();
  const [, createScenario] = useCreateScenarioMutation();
  const [scenarios, getScenarios] = useGetNotebookScenariosQuery({
    variables: { notebookId },
  });
  const routeParams = useRouteParams(notebooks({}).notebook);
  const selectedScenario = routeParams.scenario;

  const nav = useNavigate();
  const notebookNav = notebooks({}).notebook;
  const go = useCallback(
    (params: Partial<Parameters<typeof notebookNav>[0]>, replace = false) => {
      nav(`${notebookNav({ ...routeParams, ...params }).$}`, { replace });
    },
    [nav, notebookNav, routeParams]
  );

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
                go({ scenario: scenario.id }, true);
              }}
            >
              {scenario.id}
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
