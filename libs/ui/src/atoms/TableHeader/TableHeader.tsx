import React, { ElementType, FC } from 'react';
import { css } from '@emotion/react';
import { cssVar, display, p13Medium, setCssVar } from '../../primitives';
import { table } from '../../styles';
import type { TableCellType } from '../../types';
import { getStringType, getTypeIcon } from '../../utils';

const columnStyles = css(p13Medium, {
  display: 'grid',
  gridTemplateColumns: '1fr 24px',
  overflowX: 'hidden',
  alignItems: 'center',

  backgroundColor: cssVar('highlightColor'),
  // Keep hover effect when hovered, focused or the dropdown menu is opened.
  '&:hover, &:focus-within, &[data-highlight="true"]': {
    backgroundColor: cssVar('strongHighlightColor'),
  },

  boxShadow: `inset 0px -2px 0px ${cssVar('strongHighlightColor')}`,

  minHeight: table.thMinHeight,
  minWidth: table.thMinWidth,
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
  as?: ElementType;
  children?: React.ReactNode;
  highlight?: boolean;
  empty?: boolean;
  focused?: boolean;
  icon?: React.ReactNode;
  type?: TableCellType;
  menu?: React.ReactNode;
}

export const TableHeader = ({
  as = 'th',
  children,
  highlight = false,
  empty = false,
  focused = false,
  icon,
  type = getStringType(),
  menu,
}: TableHeaderProps): ReturnType<FC> => {
  const Icon = getTypeIcon(type);
  return React.createElement(as, {
    css: columnStyles,
    'data-highlight': highlight,
    children: (
      <>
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
      </>
    ),
  });
};
