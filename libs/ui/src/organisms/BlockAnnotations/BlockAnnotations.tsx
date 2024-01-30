import { useContext } from 'react';
import { GetNotebookAnnotationsQuery } from '@decipad/graphql-client';
import { AnnotationsContext } from '../../templates/Annotations/Annotations';

const Annotation = () => {};

type AnnotationArray = NonNullable<
  GetNotebookAnnotationsQuery['getCommentsByPadId']
>;
type Annotation = NonNullable<AnnotationArray[number]>;

export const BlockAnnotations = ({ blockId }: { blockId: string }) => {
  const annotations = useContext(AnnotationsContext);
  if (!annotations) return <p>No annotations</p>;

  const blockAnnotations = annotations.filter(
    (annotation): annotation is Annotation => annotation?.block_id === blockId
  );

  return (
    <div>
      {blockAnnotations.map((annotation) => (
        <div key={annotation.id}>{annotation.content}</div>
      ))}
    </div>
  );
};
