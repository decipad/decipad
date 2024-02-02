import { css } from '@emotion/react';
import { AnnotationArray } from 'libs/ui/src/modules/editor/BlockAnnotations/BlockAnnotations';
import { createContext } from 'react';

const containerStyles = css({
  width: '100%',
  position: 'relative',
});

export const AnnotationsContext = createContext<{
  annotations: AnnotationArray;
  articleRef: React.RefObject<HTMLElement>;
} | null>(null);

export default () => {
  return (
    <div css={containerStyles} id="annotations-container">
      {/* Annotations are rendered by DraggableBlock, and they get their data from a provider in Notebook */}
    </div>
  );
};
