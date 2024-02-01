import { RefObject, useContext, useEffect, useRef, useState } from 'react';
import { GetNotebookAnnotationsQuery } from '@decipad/graphql-client';
import { css } from '@emotion/react';
import { AnnotationsContext } from '../../annotations';
import { fromUnixTime, format } from 'date-fns';
import { grey400, orange300 } from 'libs/ui/src/primitives';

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

const annotationContainerStyles = css(`
  padding: 8px;
  border-bottom: solid 2px #F5F7FA; // TODO: use theme
`);

const annotationHeaderStyles = css(`
  margin: 8px;
  display: grid;
  grid-template-columns: 1fr 2fr;
  grid-template-rows: auto 1fr;
  column-gap: 8px;
`);

const avatarStyles = css(`
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: ${orange300.rgb};
  box-shadow: 0px 2px 16px -4px rgba(0, 0, 0, 0.06);
  grid-column: 1 / 2;
  grid-row: 1 / 3;

`);

const usernameStyles = css(`
  font-weight: bold;
  grid-column: 2 / 3;
  grid-row: 1 / 2; 

`);

const dateStyles = css(`
  color: ${grey400.rgb};
  grid-column: 2 / 3;
  grid-row: 2 / 3;

`);

const annotationContentStyles = css(`
  margin: 8px;
`);

const Annotation = ({ user_id, content, dateCreated }: Annotation) => {
  return (
    <div css={annotationContainerStyles}>
      <div css={annotationHeaderStyles}>
        <div css={avatarStyles}></div>
        <div css={usernameStyles}>{user_id}</div>
        <div css={dateStyles}>
          {format(fromUnixTime(dateCreated / 1000), `HH:mm, MMM do, yyyy`)}
        </div>
      </div>
      <div css={annotationContentStyles}>{content}</div>
    </div>
  );
};

const blockContainerStyles = css(`
  position: absolute;
  background: white;
  border-radius: 16px;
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

  if (blockAnnotations.length === 0) return null;

  blockAnnotations.sort((a, b) => {
    return (
      new Date(a.dateCreated).getTime() - new Date(b.dateCreated).getTime()
    );
  });

  return (
    <div
      css={blockContainerStyles}
      style={{
        top: offset,
      }}
    >
      {blockAnnotations.map((annotation) => (
        <Annotation key={annotation.id} {...annotation} />
      ))}
    </div>
  );
};
