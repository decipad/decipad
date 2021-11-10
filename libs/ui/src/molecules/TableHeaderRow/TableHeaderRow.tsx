import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { cssVar, grey250 } from '../../primitives';
import { Create } from '../../icons';
import { noop } from '../../utils';

const thStyles = css({
  backgroundColor: cssVar('highlightColor'),
  '&:hover, &:focus-within': {
    backgroundColor: cssVar('strongHighlightColor'),
  },

  boxShadow: `inset 0px -2px 0px ${grey250.rgb}`,

  // Each row is as tall as the tallest cell, so our rows are at least this high.
  height: '32px',
  width: '44px',

  padding: 0,
});

const buttonStyles = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '100%',
  width: '100%',
});

const iconWrapperStyles = css({
  height: '20px',
  width: '20px',
});

interface TableHeaderRowProps {
  readonly children: ReactNode;
  readonly onAddColumn?: () => void;
}

export const TableHeaderRow = ({
  children,
  onAddColumn = noop,
}: TableHeaderRowProps): ReturnType<FC> => {
  return (
    <tr>
      {children}
      <th css={thStyles}>
        <button css={buttonStyles} onClick={onAddColumn}>
          <span css={iconWrapperStyles}>
            <Create />
          </span>
        </button>
      </th>
    </tr>
  );
};
