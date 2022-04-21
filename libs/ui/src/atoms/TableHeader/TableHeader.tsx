import { css } from '@emotion/react';
import { FC } from 'react';
import { cssVar, p13Medium } from '../../primitives';
import { table } from '../../styles';
import { borderRadius } from '../../styles/table';
import type { TableCellType } from '../../types';
import { getTypeIcon } from '../../utils';

const columnStyles = css(p13Medium, {
  display: 'grid',
  overflowX: 'hidden',
  alignItems: 'center',

  backgroundColor: cssVar('highlightColor'),
  // Keep hover effect when hovered, focused or the dropdown menu is opened.
  '&:hover, &:focus-within, &[data-highlight="true"]': {
    backgroundColor: cssVar('strongHighlightColor'),
  },

  minHeight: table.thMinHeight,
  padding: `0 ${table.cellSidePadding}`,
  verticalAlign: 'middle',

  boxShadow: `inset 0px -2px 0px ${cssVar('strongHighlightColor')}`,

  // inner border
  borderBottom: cssVar('innerBorder'),
  ':not(:last-of-type)': {
    borderRight: cssVar('innerBorder'),
  },

  // outer border
  borderTop: cssVar('outerBorder'),
  ':first-of-type': {
    borderLeft: cssVar('outerBorder'),
    borderTopLeftRadius: borderRadius,
  },
  ':last-of-type': {
    borderRight: cssVar('outerBorder'),
    borderTopRightRadius: borderRadius,
  },
});

const headerWrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'left',
  gap: '6px',
  minHeight: '100%',
});

const columnTypeStyles = css({
  display: 'grid',
  alignItems: 'center',
  width: '16px',
  height: '16px',
});

export interface TableHeaderProps {
  children?: React.ReactNode;
  highlight?: boolean;
  icon?: React.ReactNode;
  type?: TableCellType;
  rightSlot?: React.ReactNode;
}

export const TableHeader = ({
  children,
  highlight = false,
  type,
  icon = getTypeIcon(type),
  rightSlot,
}: TableHeaderProps): ReturnType<FC> => {
  return (
    <th css={columnStyles} data-highlight={highlight}>
      <div css={headerWrapperStyles}>
        {icon && <span css={columnTypeStyles}>{icon}</span>}
        {children}
        {rightSlot}
      </div>
    </th>
  );
};
