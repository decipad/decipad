import { useEffect, useState } from 'react';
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
import { AnimatePresence } from 'framer-motion';
import { useActiveElement } from '@decipad/react-utils';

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
  const containerRef = useActiveElement(() => setCollapsed(true));

  const offset = useVerticalOffset(articleRef, blockRef);

  const [containerRect, setContainerRect] = useState<DOMRectReadOnly | null>(
    null
  );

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
      <AnimatePresence>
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
            isReply={true}
            blockId={blockId}
            notebookId={notbeookId}
            closeAnnotation={() => setShowNewAnnotation(false)}
            scenarioId={scenarioId}
          />
        </Styled.Annotation>
      </AnimatePresence>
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
    <AnimatePresence>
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
        onMouseOver={() => setBlockHighlighted(true)}
        onMouseOut={() => setBlockHighlighted(false)}
      >
        {collapsed ? (
          <CollapsedAnnotation
            collapsed={collapsed}
            setCollapsed={setCollapsed}
            annotations={blockAnnotations}
          />
        ) : (
          <>
            {blockAnnotations.map((annotation) => {
              if (annotation.scenario_id !== scenarioId) {
                return null;
              }

              return (
                <SingleAnnotation
                  key={annotation.id}
                  deleteAnnotation={deleteAnnotation}
                  setCollapsed={setCollapsed}
                  {...annotation}
                />
              );
            })}
            <NewAnnotation
              isReply={false}
              blockId={blockId}
              notebookId={notbeookId}
              closeAnnotation={() => setShowNewAnnotation(false)}
              scenarioId={scenarioId}
            />
          </>
        )}
      </Styled.Annotation>
    </AnimatePresence>
  );
};
