import { useContext } from 'react';
import { GetNotebookAnnotationsQuery } from '@decipad/graphql-client';
import { AnnotationsContext } from '../../templates/Annotations/Annotations';
import { css } from '@emotion/react';

const Annotation = () => {};

const blockContainerStyles = css(`
  position: absolute;
`);

export type AnnotationArray = NonNullable<
  GetNotebookAnnotationsQuery['getCommentsByPadId']
>;

export type Annotation = NonNullable<AnnotationArray[number]>;

export const BlockAnnotations = ({
  blockId,
  offset,
}: {
  blockId: string;
  offset: number;
}) => {
  const ctx = useContext(AnnotationsContext);
  if (!ctx) return null;

  const { annotations, articleRef } = ctx;

  const blockAnnotations = annotations.filter(
    (annotation): annotation is Annotation => annotation?.block_id === blockId
  );

  return (
    <div
      css={blockContainerStyles}
      style={{
        top: offset,
      }}
    >
      {blockAnnotations.map((annotation) => (
        <div key={annotation.id}>{annotation.content}</div>
      ))}
    </div>
  );
};
