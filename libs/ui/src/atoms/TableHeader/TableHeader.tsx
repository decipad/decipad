import { PlateComponentAttributes } from '@decipad/editor-types';
import { useStyle } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { FC, MutableRefObject } from 'react';
import { ConnectDragSource } from 'react-dnd';
import { p13Medium, strongOpacity, transparency } from '../../primitives';
import { table } from '../../styles';
import { DropLine } from '..';
import { DragHandle as DragHandleIcon } from '../../icons';
import {
  AvailableSwatchColor,
  baseSwatches,
  defaultTableColor,
  getStringType,
  getTypeIcon,
} from '../../utils';
import type { TableCellType } from '../../types';

const columnStyles = css(p13Medium, {
  display: 'grid',
  alignItems: 'center',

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

const dropStyles = css({
  position: 'absolute',
  top: 0,
});

const leftDropStyles = css({
  left: '-8px',
});

const rightDropStyles = css({
  right: '-8px',
});

const editableChildrenWrapperStyles = css({
  width: '75px',
});

export interface TableHeaderProps {
  children?: React.ReactNode;
  highlight?: boolean;
  type?: TableCellType;
  color?: AvailableSwatchColor;
  menu?: React.ReactNode;
  attributes?: PlateComponentAttributes;
  dropLine?: 'left' | 'right';
  draggable?: boolean;
  isDragging?: boolean;
  dragRef?: ConnectDragSource;
  elementRef?: MutableRefObject<HTMLTableCellElement | null>;
  isEditable?: boolean;
  showIcon?: boolean;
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
  type = getStringType(),
  menu,
  attributes,
  elementRef,
  draggable = false,
  dragRef,
  dropLine,
  isEditable = false,
  showIcon = true,
}: TableHeaderProps): ReturnType<FC> => {
  const Icon = getTypeIcon(type);
  const { color = defaultTableColor } = useStyle();
  return (
    <th
      {...attributes}
      css={[
        columnStyles,
        css({
          backgroundColor:
            color &&
            transparency(
              baseSwatches[color as AvailableSwatchColor],
              strongOpacity
            ).rgba,
          // Keep hover effect when hovered, focused or the dropdown menu is opened.
          '&:hover, &:focus-within, &[data-highlight="true"]': {
            backgroundColor:
              color && baseSwatches[color as AvailableSwatchColor].rgb,
          },

          boxShadow:
            color &&
            `inset 0px -2px 0px ${
              baseSwatches[color as AvailableSwatchColor].rgb
            }`,
        }),
      ]}
      data-highlight={highlight}
    >
      <div ref={elementRef} css={{ position: 'relative' }}>
        {dropLine === 'left' && (
          <div css={[dropStyles, leftDropStyles]}>
            left
            <DropLine variant="inline" />
          </div>
        )}
        <div css={headerWrapperStyles} ref={dragRef}>
          {draggable && <DragHandle />}
          {showIcon && (
            <span contentEditable={false} css={columnTypeStyles}>
              <Icon />
            </span>
          )}
          <div
            css={[
              childrenWrapperStyles,
              isEditable && editableChildrenWrapperStyles,
            ]}
          >
            {children}
          </div>
          {menu}
        </div>
        {dropLine === 'right' && (
          <div css={[dropStyles, rightDropStyles]}>
            <DropLine variant="inline" />
          </div>
        )}
      </div>
    </th>
  );
};
