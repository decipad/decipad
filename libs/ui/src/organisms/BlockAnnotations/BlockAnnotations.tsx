import { RefObject, useContext, useEffect, useRef, useState } from 'react';
import { GetNotebookAnnotationsQuery } from '@decipad/graphql-client';
import { AnnotationsContext } from '../../templates/Annotations/Annotations';
import { css } from '@emotion/react';

const useVerticalOffset = (
  containerRef: RefObject<HTMLElement>,
  childRef: RefObject<HTMLElement>
): number => {
  const [offset, setOffset] = useState<number>(0);
  const observer = useRef<MutationObserver | null>(null);

  const calculateOffset = (): void => {
    if (containerRef.current && childRef.current) {
      const containerRect = containerRef.current.getBoundingClientRect();
      const childRect = childRef.current.getBoundingClientRect();
      setOffset(childRect.top - containerRect.top);
    }
  };

  useEffect(() => {
    calculateOffset();

    // Setting up the observer to listen for DOM changes
    observer.current = new MutationObserver(calculateOffset);
    if (containerRef.current) {
      observer.current.observe(containerRef.current, {
        attributes: true,
        childList: true,
        subtree: true,
      });
    }

    // Clean up
    return () => {
      if (observer.current) {
        observer.current.disconnect();
      }
    };
  }, [containerRef, childRef]);

  return offset;
};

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
  blockRef,
}: {
  blockId: string;
  blockRef: React.RefObject<HTMLElement>;
}) => {
  const ctx = useContext(AnnotationsContext);
  if (!ctx) return null;

  const { annotations, articleRef } = ctx;
  const offset = useVerticalOffset(articleRef, blockRef);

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
