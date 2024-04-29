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
import { useCallback, useEffect, useState } from 'react';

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
  const containerRef = useActiveElement(() => {
    setCollapsed(true);
    setShowNewAnnotation(false);
  });

  const offset = useVerticalOffset(articleRef, blockRef);

  const [scrollY, setScrollY] = useState(0);

  const onDeleteAnnotation = useCallback(
    (id: string) => {
      deleteAnnotation({ annotationId: id });
    },
    [deleteAnnotation]
  );

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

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
          scroll={scrollY}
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

  return (
    <AnimatePresence>
      <Styled.Annotation
        scroll={scrollY}
        collapsed={collapsed}
        offset={offset}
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
        onMouseEnter={() => setBlockHighlighted(true)}
        onMouseLeave={() => setBlockHighlighted(false)}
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
                  deleteAnnotation={onDeleteAnnotation}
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
