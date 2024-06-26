import {
  GetNotebookAnnotationsQuery,
  useGetNotebookAnnotationsQuery,
} from '@decipad/graphql-client';
import { useAnnotations } from '@decipad/react-contexts';
import { useActiveElement } from '@decipad/react-utils';
import { DragHandle } from 'libs/ui/src/icons';
import { ThumbnailChat } from 'libs/ui/src/icons/thumbnail-icons';
import { useEffect, useMemo } from 'react';
import { ScenarioPicker } from '../Scenarios/Scenarios';
import * as Styled from './styles';

type AnnotationArray = NonNullable<
  GetNotebookAnnotationsQuery['getAnnotationsByPadId']
>;

type Annotation = NonNullable<AnnotationArray[number]>;

type AnnotationsProps = {
  notebookId: string;
};

export const Annotations: React.FC<AnnotationsProps> = ({ notebookId }) => {
  const {
    annotations,
    setAnnotations,
    expandedBlockId,
    handleExpandedBlockId,
  } = useAnnotations();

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
      <ScenarioPicker padId={notebookId} />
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
