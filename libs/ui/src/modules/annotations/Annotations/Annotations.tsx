import { useAnnotations } from '@decipad/notebook-state';
import { useActiveElement } from '@decipad/react-utils';
import { FC, useMemo } from 'react';
import { Placeholder } from './Placeholder';
import * as Styled from './styles';

export const Annotations: FC = () => {
  // TODO THIS ONE
  const { annotations, expandedBlockId, handleExpandedBlockId } =
    useAnnotations();

  const containerRef = useActiveElement(() => handleExpandedBlockId(undefined));

  const showPlaceholder = useMemo(
    () =>
      (annotations == null || annotations.length === 0) &&
      expandedBlockId == null,
    [annotations, expandedBlockId]
  );

  return (
    <Styled.AnnotationContainer
      id="annotations-container"
      data-testid={'comment-sidebar'}
      ref={containerRef}
    >
      {showPlaceholder && <Placeholder />}
    </Styled.AnnotationContainer>
  );
};
