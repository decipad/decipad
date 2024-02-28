import {
  KeyboardEventHandler,
  RefObject,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  DeleteAnnotationMutation,
  Exact,
  GetNotebookAnnotationsQuery,
  useCreateAnnotationMutation,
  useDeleteAnnotationMutation,
} from '@decipad/graphql-client';
import { css } from '@emotion/react';
import { fromUnixTime, format } from 'date-fns';
import { cssVar, grey400 } from 'libs/ui/src/primitives';
import { Edit, Ellipsis } from 'libs/ui/src/icons';
import { AnnotationsContext, useNotebookId } from '@decipad/react-contexts';
import { useToast } from '@decipad/toast';
import { Avatar, Button } from 'libs/ui/src/shared';
import { useActiveElement } from '@decipad/react-utils';
import { UseMutationExecute } from 'urql';
import { useRouteParams, notebooks } from '@decipad/routing';
import { useNavigate } from 'react-router-dom';
import TextareaAutosize from 'react-textarea-autosize';
import { motion } from 'framer-motion';
import { CollapsedView } from './CollapsedView';

const useVerticalOffset = (
  containerRef: RefObject<HTMLElement>,
  childRef: RefObject<HTMLElement>
): number => {
  const [offset, setOffset] = useState<number>(0);
  const observer = useRef<MutationObserver | null>(null);

  const calculateOffset = useCallback((): void => {
    if (containerRef.current && childRef.current) {
      const containerRect = containerRef.current.getBoundingClientRect();
      const childRect = childRef.current.getBoundingClientRect();
      setOffset(childRect.top - containerRect.top);
    }
  }, [containerRef, childRef, setOffset]);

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
  }, [containerRef, childRef, calculateOffset]);

  return offset;
};

const annotationContainerStyles = css(`
  padding: 8px;
  width: 100%;
  &:first-of-type {
    padding-top: 0
  }
`);

const annotationHeaderStyles = css(`
  margin: 8px;
  display: grid;
  grid-template-columns: auto 1fr auto;
  grid-template-rows: auto 1fr;
  column-gap: 8px;
  row-gap: 3px;
  border-bottom: solid 1px ${grey400.hex};
  padding-bottom: 8px;
`);

const avatarContainerStyles = css(`
  width: 28px;
  height: 28px;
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
  font-size: 12px;
`);

const menuButtonStyles = css(`
  grid-column: 3 / 4;
  grid-row: 1 / 3;
  justify-self: end;
  align-self: center;
  position: relative;
  & > button {
    width: 18px;
    height: 18px;
  }
`);

const annotationContentStyles = css(`
  margin: 8px;
`);

const menuStyles = css(`
  position: absolute;
  top: 18px;
  right: 0;

  display: flex;
  padding: 6px;
  flex-direction: column;
  align-items: stretch;

  border-radius: 8px;
  border: 1px solid var(--Gray-200, #ECF0F6);
  background: var(--black-white-white, #FFF);
  box-shadow: 0px 2px 12px 0px rgba(119, 126, 137, 0.08), 0px 1px 2px 0px rgba(119, 126, 137, 0.02);

  button {
    padding: 6px;
    border-radius: 6px;
    display: flex;
  }
  button:hover {
    background: ${cssVar('backgroundAccent')};
  }
`);

const renderAnnotationString = (annotationString: string) => {
  return annotationString.split('\n').map((str, index) => {
    return (
      <span key={index}>
        {str}
        <br />
      </span>
    );
  });
};

const AnnotationView = ({
  id,
  user,
  content,
  dateCreated,
  deleteAnnotation,
}: Annotation & {
  deleteAnnotation: UseMutationExecute<
    DeleteAnnotationMutation,
    Exact<{
      annotationId: string;
    }>
  >;
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const ref = useActiveElement(() => setShowMenu(false));
  const handleDelete = useCallback(() => {
    if (!confirm('Are you sure you want to delete this annotation?')) {
      return;
    }
    deleteAnnotation({ annotationId: id });
  }, [deleteAnnotation]);

  return (
    <div css={annotationContainerStyles}>
      <div css={annotationHeaderStyles}>
        <div css={avatarContainerStyles}>
          <Avatar
            name={user?.username || ''}
            useSecondLetter={false}
            imageHash={user?.avatar}
          />
        </div>
        <div css={usernameStyles}>{user?.username}</div>
        <div css={dateStyles}>
          {format(fromUnixTime(dateCreated / 1000), `HH:mm, MMM do, yyyy`)}
        </div>
        <div css={menuButtonStyles} ref={ref}>
          <button onClick={() => setShowMenu((s) => !s)}>
            <Ellipsis />
          </button>

          {showMenu && (
            <div css={menuStyles}>
              <button onClick={handleDelete}>Delete</button>
            </div>
          )}
        </div>
      </div>
      <div css={annotationContentStyles}>{renderAnnotationString(content)}</div>
    </div>
  );
};

const newAnnotationStyles = css(`
  display: grid;
  grid-template-columns: 16px 1fr;
  column-gap: 8px;
  margin: 12px;
  textarea {
    background: none;
  }
`);

const newAnnotationButtonStyles = css(`
  display: grid;
  grid-template-columns: auto 1fr 1fr;
  align-items: center;
  grid-gap: 8px;
  margin: 8px;
`);

const NewAnnotation = ({
  blockId,
  notebookId,
  showNewAnnotation,
  setShowNewAnnotation,
  scenarioId,
}: {
  blockId: string;
  notebookId: string;
  showNewAnnotation: boolean;
  setShowNewAnnotation: (value: boolean) => void;
  scenarioId: string | null;
}) => {
  const toast = useToast();
  const [annotation, setAnnotation] = useState<string>('');
  const [, createAnnotation] = useCreateAnnotationMutation();
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const routeParams = useRouteParams(notebooks({}).notebook);
  const nav = useNavigate();
  const notebookNav = notebooks({}).notebook;
  const go = useCallback(
    (params: Partial<Parameters<typeof notebookNav>[0]>, replace = false) => {
      nav(`${notebookNav({ ...routeParams, ...params }).$}`, { replace });
    },
    [nav, notebookNav, routeParams]
  );

  useEffect(() => {
    if (showNewAnnotation) {
      // Forgive me for what I am about to do.
      setTimeout(() => {
        inputRef.current?.focus();
      }, 0);
    }
  }, [showNewAnnotation]);

  const handleSubmit = useCallback(async () => {
    const res = await createAnnotation({
      content: annotation,
      blockId,
      padId: notebookId,
      scenarioId,
    });
    if (res.error) {
      toast.error('Error creating annotation');
      setStatus('error');
      return;
    }
    const createdAnnotation = res.data?.createAnnotation;
    if (createdAnnotation?.scenario_id) {
      if (routeParams.scenario !== createdAnnotation.scenario_id) {
        go({ scenario: createdAnnotation.scenario_id }, true);
      }
    }
    setStatus('idle');
    setAnnotation('');
    setShowNewAnnotation(false);
  }, [
    createAnnotation,
    annotation,
    blockId,
    notebookId,
    scenarioId,
    go,
    routeParams,
    toast,
    setShowNewAnnotation,
  ]);

  const handleTextAreaKeydown: KeyboardEventHandler<HTMLTextAreaElement> =
    useCallback(
      (event) => {
        const isMacOS = navigator.platform.toUpperCase().indexOf('MAC') >= 0;

        if (
          (isMacOS && event.key === 'Enter' && event.metaKey) ||
          (!isMacOS && event.key === 'Enter' && event.ctrlKey)
        ) {
          handleSubmit();
        }
      },
      [handleSubmit]
    );

  const showButtons = annotation.length > 0;

  return (
    <>
      <form css={newAnnotationStyles} onSubmit={handleSubmit}>
        <Edit />
        <TextareaAutosize
          disabled={status === 'loading'}
          ref={inputRef}
          value={annotation}
          placeholder="Add a comment..."
          onChange={(e) => setAnnotation(e.target.value)}
          onKeyDown={handleTextAreaKeydown}
          onBlur={() => {
            setShowNewAnnotation(false);
          }}
        />
      </form>
      {showButtons && (
        <div css={newAnnotationButtonStyles}>
          <motion.div
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0 },
            }}
            transition={{ duration: 0.5 }}
            css={newAnnotationButtonStyles}
          >
            <Button type="primaryBrand" onClick={handleSubmit}>
              Comment
            </Button>
            <Button
              onClick={() => {
                setAnnotation('');
              }}
            >
              Cancel
            </Button>
          </motion.div>
        </div>
      )}
    </>
  );
};

const blockContainerStyles = css(`
  width: 100%;
  position: absolute;
  background: ${cssVar('backgroundMain')};
  border-radius: 16px;
  box-shadow: 0px 0px 5px 2px rgba(0, 0, 0, 0.05);
`);

const TOP_OFFSET = 24;

export type AnnotationArray = NonNullable<
  GetNotebookAnnotationsQuery['getAnnotationsByPadId']
>;

export type Annotation = NonNullable<AnnotationArray[number]>;

export const BlockAnnotations = ({
  blockId,
  blockRef,
  showNewAnnotation,
  setShowNewAnnotation,
}: {
  blockId: string;
  blockRef: React.RefObject<HTMLElement>;
  showNewAnnotation: boolean;
  setShowNewAnnotation: (value: boolean) => void;
}) => {
  const ctx = useContext(AnnotationsContext);
  const notbeookId = useNotebookId();
  const toast = useToast();
  if (!ctx) {
    toast.error('Something went wrong loading annotations');
    throw new Error('AnnotationsContext is not defined');
  }

  const [, deleteAnnotation] = useDeleteAnnotationMutation();
  const { annotations, articleRef, expandedBlockId, setExpandedBlockId } = ctx;
  const offset = useVerticalOffset(articleRef, blockRef);

  const collapsed = expandedBlockId !== blockId;
  const setCollapsed = (isCollapsed: boolean) => {
    setExpandedBlockId(isCollapsed ? null : blockId);
  };

  const blockAnnotations = annotations.filter(
    (annotation): annotation is Annotation => annotation?.block_id === blockId
  );

  if (blockAnnotations.length === 0 && showNewAnnotation) {
    return (
      <div
        css={blockContainerStyles}
        style={{
          top: offset + TOP_OFFSET,
        }}
      >
        <NewAnnotation
          blockId={blockId}
          notebookId={notbeookId}
          showNewAnnotation={showNewAnnotation}
          scenarioId={ctx.scenarioId}
          setShowNewAnnotation={setShowNewAnnotation}
        />
      </div>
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
      (annotation) => annotation.scenario_id !== ctx.scenarioId
    ) &&
    !showNewAnnotation
  ) {
    return null;
  }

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

  const overflowing = containerRect
    ? containerRect.bottom > document.documentElement.clientHeight
      ? true
      : false
    : false;

  return (
    <div
      css={blockContainerStyles}
      style={{
        top: overflowing ? 'unset' : offset + TOP_OFFSET,
        bottom: overflowing ? 0 : 'unset',
        zIndex: collapsed ? 0 : 1,
        transform: collapsed ? '' : 'translateX(15px)',
      }}
      ref={containerRef}
    >
      <CollapsedView
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        annotations={blockAnnotations}
      />
      {collapsed ? null : (
        <>
          {blockAnnotations.map((annotation) => {
            if (annotation.scenario_id != ctx.scenarioId) {
              return null;
            }

            return (
              <AnnotationView
                key={annotation.id}
                deleteAnnotation={deleteAnnotation}
                {...annotation}
              />
            );
          })}
          <NewAnnotation
            blockId={blockId}
            notebookId={notbeookId}
            showNewAnnotation={showNewAnnotation}
            scenarioId={ctx.scenarioId}
            setShowNewAnnotation={setShowNewAnnotation}
          />
        </>
      )}
    </div>
  );
};
