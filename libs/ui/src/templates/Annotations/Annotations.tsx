import { css } from '@emotion/react';
import { createContext } from 'react';
import { AnnotationArray } from '../../organisms/BlockAnnotations/BlockAnnotations';

const containerStyles = css({
  width: 348,
  padding: '0 24px',
  position: 'relative',
});

export const AnnotationsContext = createContext<{
  annotations: AnnotationArray;
  articleRef: React.RefObject<HTMLElement>;
} | null>(null);

export const Annotations = () => {
  return <div css={containerStyles} id="annotations-container" />;
};
