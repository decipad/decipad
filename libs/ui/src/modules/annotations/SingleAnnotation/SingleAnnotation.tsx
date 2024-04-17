import {
  DeleteAnnotationMutation,
  Exact,
  GetNotebookAnnotationsQuery,
} from '@decipad/graphql-client';
import { useActiveElement } from '@decipad/react-utils';
import { css } from '@emotion/react';
import { format, fromUnixTime } from 'date-fns';
import { motion } from 'framer-motion';
import { Ellipsis } from 'libs/ui/src/icons';
import { cssVar, grey200, grey400 } from 'libs/ui/src/primitives';
import { Avatar } from 'libs/ui/src/shared';
import { useCallback, useState } from 'react';
import { UseMutationExecute } from 'urql';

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
  border-bottom: solid 1px ${grey200.hex};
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
  background: ${cssVar('backgroundMain')};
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

type AnnotationArray = NonNullable<
  GetNotebookAnnotationsQuery['getAnnotationsByPadId']
>;

type Annotation = NonNullable<AnnotationArray[number]>;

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

export const SingleAnnotation = ({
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

  const handleDelete = useCallback(
    (annotationId: string) => {
      deleteAnnotation({ annotationId });
    },
    [deleteAnnotation]
  );

  return (
    <motion.div layout="position" css={annotationContainerStyles}>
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
              <button onClick={() => handleDelete(id)}>Delete</button>
            </div>
          )}
        </div>
      </div>
      <div css={annotationContentStyles}>{renderAnnotationString(content)}</div>
    </motion.div>
  );
};
