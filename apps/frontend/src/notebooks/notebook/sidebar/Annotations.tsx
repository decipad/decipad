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
        minHeight: 200,
        width: '100%',
        table: {
          width: '100%',
        },
        input: {
          background: 'none',
        },
      }}
    >
      <h2>Scenarios</h2>
      <br />
      {Object.entries(scenarios).map(([scenarioId, scenario]) => {
        return (
          <div
            key={scenarioId}
            css={{
              // border: 'solid 1px white',
              padding: 10,
              borderRadius: 10,
              marginBottom: 20,
              background: cssVar('backgroundAccent'),
              border: scenarioId === activeScenario ? `solid 1px red` : 'none',
            }}
            onClick={() => {
              setActiveScenario(scenarioId);
            }}
          >
            <h3>
              <label htmlFor={scenarioId + '_scenario'}>
                <input
                  type="text"
                  value={scenario.name}
                  placeholder="Unnamed scenario"
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => {
                    controller.setScenarioName(scenarioId, e.target.value);
                  }}
                />
              </label>
            </h3>
            <Button
              onClick={() => {
                setActiveScenario(undefined);
                controller.deleteScenario(scenarioId);
              }}
            >
              Delete
            </Button>
          </div>
        );
      })}
      <button
        onClick={() => {
          const scenarioId = nanoid();
          controller.createScenario(scenarioId);
          setActiveScenario(scenarioId);
        }}
      >
        New Scenario
      </button>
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
