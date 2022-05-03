import { PlateComponentAttributes } from '@decipad/editor-types';
import { useStyle } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { FC } from 'react';
import { ConnectDragSource, ConnectDropTarget } from 'react-dnd';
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
  position: 'relative',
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
  width: '12px',
  height: '14px',
  opacity: 0,
  marginTop: '6px',
  ':hover': {
    zIndex: 1,
    border: '1px solid red',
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
  isEditable?: boolean;
  showIcon?: boolean;
  // drag
  draggable?: boolean;
  draggingOver?: boolean;
  dragSource?: ConnectDragSource;
  // drop
  dropTarget?: ConnectDropTarget;
  dropDirection?: 'left' | 'right';
}

const DragHandle = () => {
  return (
    <button css={dragHandleStyles} contentEditable={false}>
      <DragHandleIcon />
    </button>
  );
};

interface DropSourceAndTargetProps {
  dragSource: ConnectDragSource;
  dropTarget: ConnectDropTarget;
  draggingOver: boolean;
}

const DropSourceAndTarget = ({
  draggingOver,
  dragSource,
  dropTarget,
}: DropSourceAndTargetProps) => {
  return (
    <div
      css={css([
        {
          position: 'absolute',
          left: '-13px',
          right: '-9px',
          top: 0,
          bottom: 0,
          zIndex: -1,
        },
        draggingOver && {
          zIndex: 1,
          border: '1px solid red',
        },
      ])}
      ref={dragSource && dropTarget && ((node) => dragSource(dropTarget(node)))}
      contentEditable={false}
    >
      <div css={css({ position: 'relative' })}>
        <DragHandle />
      </div>
    </div>
  );
};

export const TableHeader = ({
  children,
  highlight = false,
  type = getStringType(),
  menu,
  attributes,
  isEditable = false,
  showIcon = true,
  draggable = false,
  draggingOver = false,
  dragSource,
  dropTarget,
  dropDirection,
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
      <div css={headerWrapperStyles}>
        {draggingOver && dropDirection === 'left' && (
          <div css={[dropStyles, leftDropStyles]} contentEditable={false}>
            <DropLine variant="inline" />
          </div>
        )}
        {draggable && dragSource && dropTarget && (
          <DropSourceAndTarget
            draggingOver={draggingOver}
            dragSource={dragSource}
            dropTarget={dropTarget}
          />
        )}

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
        {draggingOver && dropDirection === 'right' && (
          <div css={[dropStyles, rightDropStyles]} contentEditable={false}>
            <DropLine variant="inline" />
          </div>
        )}
      </div>
    </th>
  );
};
