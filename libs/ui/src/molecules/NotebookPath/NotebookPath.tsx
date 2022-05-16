import { css } from '@emotion/react';
import { FC } from 'react';
import {
  cssVar,
  p15Medium,
  smallestDesktop,
  smallestMobile,
} from '../../primitives';

const smallScreenQuery = `@media (max-width: ${smallestDesktop.portrait.width}px)`;
const smallestScreenQuery = `@media (max-width: ${smallestMobile.portrait.width}px)`;

const wrapperStyles = css({
  textOverflow: 'ellipsis',
  width: `${smallestMobile.portrait.width}px`,
  overflow: 'hidden',
  whiteSpace: 'nowrap',
  [smallScreenQuery]: {
    width: '150px',
  },
  [smallestScreenQuery]: {
    width: '0px',
    textOverflow: 'none',
  },
});

const notebookNameStyles = css(p15Medium, {
  color: cssVar('currentTextColor'),
  cursor: 'default',
});

interface NotebookPathProps {
  notebookName: string;
}

export const NotebookPath = ({
  notebookName,
}: NotebookPathProps): ReturnType<FC> => {
  return (
    <div css={wrapperStyles}>
      <em css={notebookNameStyles}>{notebookName || '<unnamed-notebook>'}</em>
    </div>
  );
};
