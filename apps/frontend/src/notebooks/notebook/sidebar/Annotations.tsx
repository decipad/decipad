import { AnnotationsContext } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { useContext, useEffect, useRef } from 'react';
import {
  useCreateScenarioMutation,
  useDeleteScenarioMutation,
  useGetNotebookScenariosQuery,
  useUpdateScenarioMutation,
} from '@decipad/graphql-client';
import { useScenarioNavigate } from '../hooks/useScenarioNavigate';
import { useToast } from '@decipad/toast';
import { Button } from '@decipad/ui';
import { notebooks, useRouteParams } from '@decipad/routing';
import { isFlagEnabled } from '@decipad/feature-flags';

const selectContainerStyles = css({
  display: 'grid',
  gridTemplateColumns: 'auto auto auto',
  gap: '10px',
  marginTop: 10,
});

const Scenarios = () => {
  const padId = useRouteParams(notebooks({}).notebook).notebook.id;
  const [, createScenario] = useCreateScenarioMutation();
  const [, deleteScenario] = useDeleteScenarioMutation();
  const [, updateScenario] = useUpdateScenarioMutation();
  const [scenarios] = useGetNotebookScenariosQuery({
    variables: { padId },
  });
  const toast = useToast();

  const [selectedScenarioId, setSelectedScenarioId] = useScenarioNavigate();
  const selectedScenario = scenarios.data?.getScenariosByPadId?.find(
    (scenario) => scenario?.id === selectedScenarioId
  );

  return (
    <div css={selectContainerStyles}>
      <select
        value={selectedScenarioId}
        onChange={(e) => setSelectedScenarioId(e.target.value || undefined)}
        css={css`
          grid-column: 1 / span 3;
        `}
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
            setSelectedScenarioId(scenario.data?.createScenario.id);
          } else {
            toast.error('Failed to create scenario');
          }
        }}
      >
        New
      </Button>
      {selectedScenarioId && selectedScenario && (
        <>
          <Button
            onClick={async () => {
              const newName = prompt('Enter new scenario name');
              if (!newName) {
                return;
              }
              const res = await updateScenario({
                scenarioId: selectedScenarioId,
                scenarioName: newName,
              });
              if (res.error) {
                toast.error('There was an error updating the scenario.');
              } else {
                toast.success('Scenario name updated');
              }
            }}
          >
            Edit
          </Button>
          <Button
            onClick={async () => {
              if (
                !confirm(
                  `Are you sure you want to delete the scenario ${selectedScenario.scenario_name}? This will permanently delete all related comments.`
                )
              ) {
                return;
              }
              const res = await deleteScenario({
                scenarioId: selectedScenarioId,
              });
              if (res.error) {
                toast.error('There was an error deleting the scenario.');
              } else {
                toast.success('Scenario deleted');
                setSelectedScenarioId();
              }
            }}
          >
            Delete
          </Button>
        </>
      )}
    </div>
  );
};

const containerStyles = css({
  width: '100%',
  position: 'relative',
});

const Annotations = () => {
  const ctx = useContext(AnnotationsContext);

  const annotationsContainerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // HACK: should have a ref on this child element rather than doing this!
    const scrollable = ctx?.articleRef.current?.firstElementChild;
    if (!scrollable) {
      return;
    }
    const annotationsContainer = annotationsContainerRef.current;
    if (!annotationsContainer) {
      return;
    }

    let lastKnownScrollPosition = 0;
    let ticking = false;

    const handleScroll = () => {
      if (!scrollable) return;
      lastKnownScrollPosition = scrollable.scrollTop;

      if (!ticking) {
        window.requestAnimationFrame(() => {
          annotationsContainer.style.transform = `translateY(${-lastKnownScrollPosition}px)`;
          ticking = false;
        });

        ticking = true;
      }
    };

    scrollable.addEventListener('scroll', handleScroll);

    // Cleanup function to remove the event listener
    return () => {
      if (scrollable) {
        scrollable.removeEventListener('scroll', handleScroll);
      }
    };
  }, [ctx?.articleRef, annotationsContainerRef]);

  return (
    <div
      css={containerStyles}
      id="annotations-container"
      ref={annotationsContainerRef}
    >
      {isFlagEnabled('ENABLE_SCENARIOS') && <Scenarios />}
      {(!ctx || ctx.annotations.length === 0) && (
        <div
          css={css`
            padding: 16px;
            text-align: center;
          `}
        >
          This document doesn't have any comments yet.
        </div>
      )}
    </div>
  );
};

export default Annotations;
