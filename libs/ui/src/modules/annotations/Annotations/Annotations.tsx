import { ScenariosArray, useAnnotations } from '@decipad/react-contexts';
import { useEffect, useMemo, useRef } from 'react';
import * as Styled from './styles';
import { ThumbnailChat } from 'libs/ui/src/icons/thumbnail-icons';
import { DragHandle } from 'libs/ui/src/icons';
import {
  GetNotebookAnnotationsQuery,
  useDeleteScenarioMutation,
  useGetNotebookAnnotationsQuery,
} from '@decipad/graphql-client';
import { useActiveElement } from '@decipad/react-utils';
import { Button, cssVarHex, useScenarioNavigate } from '@decipad/ui';
import { useCreateScenarioMutation } from '@decipad/graphql-client';

type AnnotationArray = NonNullable<
  GetNotebookAnnotationsQuery['getAnnotationsByPadId']
>;

type Annotation = NonNullable<AnnotationArray[number]>;

type AnnotationsProps = {
  notebookId: string;
};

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

export const Annotations: React.FC<AnnotationsProps> = ({ notebookId }) => {
  const {
    annotations,
    setAnnotations,
    expandedBlockId,
    handleExpandedBlockId,
  } = useAnnotations();
  const ctx = useAnnotations();

  const containerRef = useActiveElement(() => handleExpandedBlockId(null));

  const [annotationData] = useGetNotebookAnnotationsQuery({
    variables: {
      notebookId,
    },
    requestPolicy: 'network-only',
  });

  useEffect(() => {
    if (annotationData) {
      setAnnotations(
        annotationData.data?.getAnnotationsByPadId as Annotation[]
      );
    }
  }, [annotationData, setAnnotations]);

  const showPlaceholder = useMemo(
    () =>
      (annotations === undefined || annotations.length === 0) &&
      expandedBlockId === null,
    [annotations, expandedBlockId]
  );

  return (
    <Styled.Container id="annotations-container" ref={containerRef}>
      <ScenarioPicker padId={notebookId} scenarios={ctx.scenarios} />
      {showPlaceholder && (
        <Styled.Placeholder>
          <Styled.PlaceholderIcon>
            <ThumbnailChat />
          </Styled.PlaceholderIcon>
          <Styled.HelperTitle>Be the first one to chat</Styled.HelperTitle>
          <Styled.HelperText>
            Click on the block{' '}
            <Styled.HelperIcon>
              <DragHandle />
            </Styled.HelperIcon>{' '}
            you want to comment on
          </Styled.HelperText>
        </Styled.Placeholder>
      )}
    </Styled.Container>
  );
};
