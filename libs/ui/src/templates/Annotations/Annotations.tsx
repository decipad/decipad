import { GetNotebookAnnotationsQuery } from '@decipad/graphql-client';
import { css } from '@emotion/react';
import { createContext } from 'react';

const containerStyles = css({
  width: 348,
  padding: '0 24px',
});

export const AnnotationsContext = createContext<
  GetNotebookAnnotationsQuery['getCommentsByPadId'] | null
>(null);

export const Annotations = () => {
  return <div css={containerStyles} id="annotations-container" />;
};
