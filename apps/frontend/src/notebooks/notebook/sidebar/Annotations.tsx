import {
  AnnotationsContext,
  ControllerProvider,
  ScenariosArray,
} from '@decipad/react-contexts';
import { Button, cssVarHex, tabletScreenQuery } from '@decipad/ui';
import { css } from '@emotion/react';
import { useContext, useEffect, useRef } from 'react';
import { useScenarioNavigate } from '../hooks/useScenarioNavigate';
import {
  useCreateScenarioMutation,
  useDeleteScenarioMutation,
} from '@decipad/graphql-client';

const containerStyles = css({
  width: '100%',
  position: 'relative',
});

const noCommentsStyles = css({
  padding: 16,
  textAlign: 'center',
  height: 'calc(100vh - 81px)',
  display: 'flex',
  alignItems: 'center',
  [tabletScreenQuery]: {
    display: 'none',
  },
});

const ScenarioPicker = ({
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
          // Replace with call to create scenario
          createScenario({
            name: 'New Scenario',
            padId,
          });
        }}
        type="primary"
      >
        New Scenario
      </Button>
    </div>
  );
};

const Annotations = ({ notebookId }: { notebookId: string }) => {
  const ctx = useContext(AnnotationsContext);
  const docsync = useContext(ControllerProvider);
  if (ctx?.annotations === undefined) {
    return null;
  }

  return (
    <div
      css={containerStyles}
      id="annotations-container"
      onClick={() => {
        ctx?.setExpandedBlockId(null);
      }}
    >
      {docsync && (
        <ScenarioPicker padId={notebookId} scenarios={ctx.scenarios} />
      )}
      {(!ctx || ctx.annotations.length === 0) &&
        // Hide message if user is in the process of creating the first comment.
        ctx?.expandedBlockId === null && (
          <div css={noCommentsStyles}>
            This document doesn't have any comments yet.
          </div>
        )}
    </div>
  );
};

export default Annotations;
