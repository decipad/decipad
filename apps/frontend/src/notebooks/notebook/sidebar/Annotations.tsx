import {
  MinimalRootEditorWithEventsAndTabsAndUndoAndTitleEditorAndScenarios,
  WithScenarios,
} from '@decipad/editor-types';
import {
  AnnotationsContext,
  ControllerProvider,
} from '@decipad/react-contexts';
import { Button, cssVar, cssVarHex, tabletScreenQuery } from '@decipad/ui';
import { css } from '@emotion/react';
import { nanoid } from 'nanoid';
import { useContext, useEffect, useState } from 'react';
import { useScenarioNavigate } from '../hooks/useScenarioNavigate';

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
  controller,
}: {
  controller: MinimalRootEditorWithEventsAndTabsAndUndoAndTitleEditorAndScenarios;
}) => {
  const [scenarios, setScenarios] = useState<WithScenarios['scenarios']>(
    controller.scenarios
  );
  const [activeScenario, setActiveScenario] = useScenarioNavigate();

  useEffect(() => {
    setScenarios(controller.scenarios);
    controller.observeScenarios(() => {
      setScenarios(controller.scenarios);
    });
  }, [controller, setScenarios]);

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
          {Object.entries(scenarios).map(([scenarioId, scenario]) => (
            <option key={scenarioId} value={scenarioId}>
              {scenario.name || 'Unnamed scenario'}
            </option>
          ))}
        </select>

        {activeScenario && (
          <Button
            onClick={() => {
              setActiveScenario(undefined);
              controller.deleteScenario(activeScenario);
            }}
            type="primary"
          >
            Delete
          </Button>
        )}
      </div>

      <Button
        onClick={() => {
          const scenarioId = nanoid();
          controller.createScenario(scenarioId);
          setActiveScenario(scenarioId);
        }}
        type="primary"
      >
        New Scenario
      </Button>
    </div>
  );
};

const Annotations = () => {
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
      {docsync && <ScenarioPicker controller={docsync} />}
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
