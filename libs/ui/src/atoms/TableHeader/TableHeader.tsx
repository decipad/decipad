import React, { FC } from 'react';
import { css } from '@emotion/react';
import { PlateComponentAttributes } from '@decipad/editor-types';
import { cssVar, display, p13Medium, setCssVar } from '../../primitives';
import { table } from '../../styles';
import type { TableCellType } from '../../types';
import { getStringType, getTypeIcon } from '../../utils';

const thStyles = css({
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

const columnStyles = css(p13Medium, {
  display: 'grid',
  gridTemplateColumns: '1fr 16px',
  minHeight: table.thMinHeight,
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

const headerMenuStyles = css({
  alignSelf: 'right',
});

const placeholderStyles = css({
  cursor: 'text',

  // overlap content (blinking caret) and placeholder
  display: 'grid',
  '> span, ::before': {
    gridArea: '1 / 1',
  },

  '&::before': {
    ...display,
    ...p13Medium,
    ...setCssVar('currentTextColor', cssVar('weakTextColor')),
    pointerEvents: 'none',
    content: 'attr(aria-placeholder)',
    opacity: 0.5,
  },
});

export interface TableHeaderProps {
  children?: React.ReactNode;
  highlight?: boolean;
  empty?: boolean;
  focused?: boolean;
  icon?: React.ReactNode;
  type?: TableCellType;
  menu?: React.ReactNode;
  attributes?: PlateComponentAttributes;
}

export const TableHeader = ({
  children,
  highlight = false,
  empty = false,
  focused = false,
  icon,
  type = getStringType(),
  attributes,
  menu,
}: TableHeaderProps): ReturnType<FC> => {
  const Icon = getTypeIcon(type);
  return (
    <th {...attributes} css={thStyles} data-highlight={highlight}>
      <div css={columnStyles}>
        <div css={headerWrapperStyles}>
          {icon ?? (
            <span contentEditable={false} css={columnTypeStyles}>
              <Icon />
            </span>
          )}
          <span
            css={placeholderStyles}
            aria-placeholder={empty && !focused ? 'ColumnName' : ''}
          >
            <span>{children}</span>
          </span>
        </div>
        <div css={headerMenuStyles} contentEditable={false}>
          {menu}
        </div>
      </div>
    </th>
  );
};
