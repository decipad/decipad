import { PlateComponentAttributes } from '@decipad/editor-types';
import { css } from '@emotion/react';
import { FC, MutableRefObject } from 'react';
import { ConnectDragSource } from 'react-dnd';
import { cssVar, p13Medium } from '../../primitives';
import { table } from '../../styles';
import type { TableCellType } from '../../types';
import { getStringType, getTypeIcon } from '../../utils';
import { DropLine } from '..';
import { DragHandle as DragHandleIcon } from '../../icons';

const columnStyles = css(p13Medium, {
  display: 'grid',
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
  display: 'grid',
  alignItems: 'center',
  width: '12px',
  height: '12px',
});

const childrenWrapperStyles = css({
  whiteSpace: 'nowrap',
  width: '75px',
  overflow: 'hidden',
  textAlign: 'left',
});

const dragHandleStyles = css({
  width: '10px',
  height: '10px',
  opacity: 0,
  ':hover': {
    opacity: 100,
  },
});
export interface TableHeaderProps {
  children?: React.ReactNode;
  highlight?: boolean;
  icon?: React.ReactNode;
  type?: TableCellType;
  menu?: React.ReactNode;
  attributes?: PlateComponentAttributes;
  dropLine?: 'left' | 'right';
  ref?: MutableRefObject<HTMLTableCellElement | null>;
  draggable?: boolean;
  isDragging?: boolean;
  dragRef?: ConnectDragSource;
}

const DragHandle = () => {
  return (
    <button css={dragHandleStyles} contentEditable={false}>
      <DragHandleIcon />
    </button>
  );
};

export const TableHeader = ({
  children,
  highlight = false,
  icon,
  type = getStringType(),
  menu,
  attributes,
  ref,
  draggable = false,
  isDragging = false,
  dragRef,
  dropLine,
}: TableHeaderProps): ReturnType<FC> => {
  const Icon = getTypeIcon(type);
  return (
    <th
      {...attributes}
      ref={isDragging ? dragRef : ref}
      css={columnStyles}
      data-highlight={highlight}
    >
      {dropLine === 'left' && <DropLine variant="inline" />}
      <div css={headerWrapperStyles}>
        {draggable && <DragHandle />}
        <span contentEditable={false} css={columnTypeStyles}>
          {icon || <Icon />}
        </span>
        <div css={childrenWrapperStyles}>{children}</div>
        {menu}
      </div>
      {dropLine === 'right' && <DropLine variant="inline" />}
    </th>
  );
};
