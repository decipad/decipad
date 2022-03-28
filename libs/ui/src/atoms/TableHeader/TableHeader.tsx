import { css } from '@emotion/react';
import { FC } from 'react';
import { PlateComponentAttributes } from '@decipad/editor-types';
import { cssVar, p13Medium } from '../../primitives';
import { table } from '../../styles';
import type { TableCellType } from '../../types';
import { getStringType, getTypeIcon } from '../../utils';

const columnStyles = css(p13Medium, {
  display: 'grid',
  overflowX: 'hidden',
  alignItems: 'center',

  backgroundColor: cssVar('highlightColor'),
  // Keep hover effect when hovered, focused or the dropdown menu is opened.
  '&:hover, &:focus-within, &[data-highlight="true"]': {
    backgroundColor: cssVar('strongHighlightColor'),
  },

  boxShadow: `inset 0px -2px 0px ${cssVar('strongHighlightColor')}`,

  minHeight: table.thMinHeight,
  paddingLeft: table.cellSidePadding,
  paddingRight: '8px',
  verticalAlign: 'middle',
});

const headerWrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'left',
  gap: '6px',
  minHeight: '100%',
});

const columnTypeStyles = css({
  height: '16px',
  width: '16px',
  display: 'grid',
});

export interface TableHeaderProps {
  attributes?: PlateComponentAttributes;
  children?: React.ReactNode;
  highlight?: boolean;
  icon?: React.ReactNode;
  type?: TableCellType;
  menu?: React.ReactNode;
}

export const TableHeader = ({
  attributes,
  children,
  highlight = false,
  icon,
  type = getStringType(),
  menu,
}: TableHeaderProps): ReturnType<FC> => {
  const Icon = getTypeIcon(type);
  return (
    <th {...attributes} css={columnStyles} data-highlight={highlight}>
      <div css={headerWrapperStyles}>
        {icon ?? (
          <span contentEditable={false} css={columnTypeStyles}>
            <Icon />
          </span>
        )}
        {children}
        <div contentEditable={false}>{menu}</div>
      </div>
    </th>
  );
};
