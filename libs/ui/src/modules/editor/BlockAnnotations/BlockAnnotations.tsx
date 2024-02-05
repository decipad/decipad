import { RefObject, useContext, useEffect, useRef, useState } from 'react';
import {
  GetNotebookAnnotationsQuery,
  useCreateCommentMutation,
} from '@decipad/graphql-client';
import { css } from '@emotion/react';
import { AnnotationsContext } from '../../annotations';
import { fromUnixTime, format } from 'date-fns';
import { grey400 } from 'libs/ui/src/primitives';
import { Edit } from 'libs/ui/src/icons';
import { useNotebookId } from '@decipad/react-contexts';
import { useToast } from '@decipad/toast';
import { Avatar } from 'libs/ui/src/shared';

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
  width: 100%;
`);

const annotationHeaderStyles = css(`
  margin: 8px;
  display: grid;
  grid-template-columns: auto 1fr;
  grid-template-rows: auto 1fr;
  column-gap: 8px;
  row-gap: 3px;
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

const annotationContentStyles = css(`
  margin: 8px;
`);

const Annotation = ({ user, content, dateCreated }: Annotation) => {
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
      </div>
      <div css={annotationContentStyles}>{content}</div>
    </div>
  );
};

const newAnnotationStyles = css(`
  display: grid;
  grid-template-columns: 16px 1fr;
  column-gap: 8px;
  margin: 12px;
`);

const NewAnnotation = ({
  blockId,
  notebookId,
  showNewComment,
  setShowNewComment,
}: {
  blockId: string;
  notebookId: string;
  showNewComment: boolean;
  setShowNewComment: (value: boolean) => void;
}) => {
  const toast = useToast();
  const [comment, setComment] = useState<string>('');
  const [, createComment] = useCreateCommentMutation();
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (showNewComment) {
      // Forgive me for what I am about to do.
      setTimeout(() => {
        inputRef.current?.focus();
      }, 0);
    }
  }, [showNewComment]);

  return (
    <form
      css={newAnnotationStyles}
      onSubmit={async (e) => {
        e.preventDefault();
        const res = await createComment({
          content: comment,
          blockId,
          padId: notebookId,
        });
        if (res.error) {
          toast.error('Error creating comment');
          setStatus('error');
          return;
        }
        setStatus('idle');
        setComment('');
        setShowNewComment(false);
      }}
    >
      <Edit />
      <input
        type="text"
        disabled={status === 'loading'}
        ref={inputRef}
        value={comment}
        placeholder="Add a comment..."
        onChange={(e) => setComment(e.target.value)}
        onBlur={() => {
          setShowNewComment(false);
        }}
      />
    </form>
  );
};

const blockContainerStyles = css(`
  width: 100%;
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
  showNewComment,
  setShowNewComment,
}: {
  blockId: string;
  blockRef: React.RefObject<HTMLElement>;
  showNewComment: boolean;
  setShowNewComment: (value: boolean) => void;
}) => {
  const ctx = useContext(AnnotationsContext);
  const notbeookId = useNotebookId();
  const toast = useToast();
  if (!ctx) {
    toast.error('Something went wrong loading annotations');
    return null;
  }

  const { annotations, articleRef } = ctx;
  const offset = useVerticalOffset(articleRef, blockRef);

  const blockAnnotations = annotations.filter(
    (annotation): annotation is Annotation => annotation?.block_id === blockId
  );

  if (blockAnnotations.length === 0 && showNewComment) {
    return (
      <div
        css={blockContainerStyles}
        style={{
          top: offset + 24,
        }}
      >
        <NewAnnotation
          blockId={blockId}
          notebookId={notbeookId}
          showNewComment={showNewComment}
          setShowNewComment={setShowNewComment}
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

  return (
    <div
      css={blockContainerStyles}
      style={{
        top: offset + 24,
      }}
    >
      {blockAnnotations.map((annotation) => (
        <Annotation key={annotation.id} {...annotation} />
      ))}
      <NewAnnotation
        blockId={blockId}
        notebookId={notbeookId}
        showNewComment={showNewComment}
        setShowNewComment={setShowNewComment}
      />
    </div>
  );
};
