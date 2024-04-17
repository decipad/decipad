import { useEffect, useRef, useState } from 'react';
import {
  GetNotebookAnnotationsQuery,
  useDeleteAnnotationMutation,
} from '@decipad/graphql-client';
import { useAnnotations, useNotebookId } from '@decipad/react-contexts';
import { CollapsedAnnotation } from '../CollapsedAnnotation/CollapsedAnnotation';
import { useVerticalOffset } from 'libs/ui/src/hooks';

import { NewAnnotation } from '../NewAnnotation/NewAnnotation';
import { SingleAnnotation } from '../SingleAnnotation/SingleAnnotation';

import * as Styled from './styles';

export type AnnotationArray = NonNullable<
  GetNotebookAnnotationsQuery['getAnnotationsByPadId']
>;

export type Annotation = NonNullable<AnnotationArray[number]>;

export const BlockAnnotations = ({
  blockId,
  blockRef,
  showNewAnnotation,
  setShowNewAnnotation,
  setBlockHighlighted,
}: {
  blockId: string;
  blockRef: React.RefObject<HTMLElement>;
  showNewAnnotation: boolean;
  setShowNewAnnotation: (value: boolean) => void;
  setBlockHighlighted: (value: boolean) => void;
}) => {
  const {
    annotations,
    articleRef,
    expandedBlockId,
    setExpandedBlockId,
    scenarioId,
  } = useAnnotations();
  const notbeookId = useNotebookId();

  const [, deleteAnnotation] = useDeleteAnnotationMutation();

  const offset = useVerticalOffset(articleRef, blockRef);

  const [containerRect, setContainerRect] = useState<DOMRectReadOnly | null>(
    null
  );
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef?.current) {
      return;
    }
    setContainerRect(containerRef.current.getBoundingClientRect());
    const resizeObserver = new ResizeObserver((entries) => {
      const contentRect = entries[0].target.getBoundingClientRect();
      setContainerRect(contentRect);
    });
    resizeObserver.observe(containerRef.current);

    return () => resizeObserver.disconnect();
  }, [containerRef]);

  const collapsed = expandedBlockId !== blockId;

  const setCollapsed = (isCollapsed: boolean) => {
    setExpandedBlockId(isCollapsed ? null : blockId);
  };

  if (annotations === undefined) {
    return null;
  }

  const blockAnnotations = annotations.filter(
    (annotation): annotation is Annotation => annotation?.block_id === blockId
  );

  if (blockAnnotations.length === 0 && showNewAnnotation) {
    return (
      <Styled.Annotation
        initial={{
          opacity: 0,
          y: 10,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        exit={{
          opacity: 0,
          y: -10,
        }}
        collapsed={false}
        offset={offset}
        overflowing={false}
      >
        <NewAnnotation
          extendedView={true}
          blockId={blockId}
          notebookId={notbeookId}
          closeAnnotation={() => setShowNewAnnotation(false)}
          scenarioId={scenarioId}
        />
      </Styled.Annotation>
    );
  }

  if (blockAnnotations.length === 0) {
    return null;
  }

  blockAnnotations.sort((a, b) => {
    return (
      new Date(a.dateCreated).getTime() - new Date(b.dateCreated).getTime()
    );
  });
  // return null if no block has annotations for current scenario
  if (
    blockAnnotations.every(
      (annotation) => annotation.scenario_id !== scenarioId
    ) &&
    !showNewAnnotation
  ) {
    return null;
  }

  const overflowing = containerRect
    ? containerRect.bottom > document.documentElement.clientHeight
    : false;

  return (
    <Styled.Annotation
      collapsed={collapsed}
      offset={offset}
      overflowing={overflowing}
      ref={containerRef}
      initial={{
        opacity: 0,
        y: 10,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      exit={{
        opacity: 0,
        y: -10,
      }}
      layout
      style={{
        borderRadius: 12,
      }}
      onMouseOver={() => setBlockHighlighted(true)}
      onMouseOut={() => setBlockHighlighted(false)}
    >
      <CollapsedAnnotation
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        annotations={blockAnnotations}
      />
      {collapsed ? null : (
        <>
          {blockAnnotations.map((annotation) => {
            if (annotation.scenario_id !== scenarioId) {
              return null;
            }

            return (
              <SingleAnnotation
                key={annotation.id}
                deleteAnnotation={deleteAnnotation}
                {...annotation}
              />
            );
          })}
          <NewAnnotation
            extendedView={false}
            blockId={blockId}
            notebookId={notbeookId}
            closeAnnotation={() => setShowNewAnnotation(false)}
            scenarioId={scenarioId}
          />
        </>
      )}
    </Styled.Annotation>
  );
};
