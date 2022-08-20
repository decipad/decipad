import type { TableCellType } from '@decipad/editor-types';
import { ElementAttributes } from '@decipad/editor-types';
import { css } from '@emotion/react';
import { FC, forwardRef, HTMLAttributes, useContext } from 'react';
import {
  ConnectDragPreview,
  ConnectDragSource,
  ConnectDropTarget,
} from 'react-dnd';
import { useMergedRef } from '../../hooks/index';
import { DragHandle as DragHandleIcon } from '../../icons';
import { p13Medium, strongOpacity, transparency } from '../../primitives';
import { table } from '../../styles';
import {
  AvailableSwatchColor,
  baseSwatches,
  getStringType,
  getTypeIcon,
  TableStyleContext,
} from '../../utils';
import { ColumnDropLine } from '../DropLine/ColumnDropLine';

const columnStyles = css(p13Medium, {
  position: 'relative',

  minHeight: table.thMinHeight,
  paddingLeft: table.tdHorizontalPadding,
  paddingRight: '8px',
});

const headerWrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
  minHeight: '30px',
  gap: '6px',
  position: 'relative',
});

const columnTypeStyles = css({
  display: 'inline-block',
  width: '12px',
  height: '12px',
});

const childrenWrapperStyles = css({
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textAlign: 'left',
});

const dragHandleStyles = css({
  height: '100%',
  width: '100%',
  pointerEvents: 'all',
  cursor: 'grab',
});

const DragHandle = () => {
  return (
    <button css={dragHandleStyles} contentEditable={false}>
      <DragHandleIcon />
    </button>
  );
};

interface DropSourceAndTargetProps
  extends Pick<HTMLAttributes<HTMLElement>, 'onMouseEnter' | 'onMouseLeave'> {
  draggingOver: boolean;
  showDragHandle?: boolean;
  onSelectColumn?: () => void;
}

const DropSourceAndTarget = forwardRef<
  HTMLDivElement,
  DropSourceAndTargetProps
>(
  (
    {
      draggingOver,
      showDragHandle,
      onSelectColumn,
      onMouseEnter,
      onMouseLeave,
    },
    ref
  ) => {
    return (
      <div
        css={css({
          position: 'absolute',
          top: -24,
          left: -12,
          visibility: showDragHandle ? 'visible' : 'hidden',
          display: 'flex',
          justifyContent: 'center',
          width: 'calc(100% + 20px)',
          ':hover': {
            visibility: 'visible',
          },
          pointerEvents: draggingOver ? 'all' : 'none', // IMPORTANT!
        })}
        contentEditable={false}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        <div
          css={css([
            {
              width: 16,
              display: 'flex',
              alignItems: 'center',
              transform: 'rotate(90deg)',
            },
          ])}
          ref={ref}
          onClick={onSelectColumn}
        >
          <DragHandle />
        </div>
      </div>
    );
  }
);

export interface TableHeaderProps
  extends Partial<DropSourceAndTargetProps>,
    Pick<HTMLAttributes<HTMLElement>, 'onMouseEnter' | 'onMouseLeave'> {
  children?: React.ReactNode;
  highlight?: boolean;
  type?: TableCellType;
  menu?: React.ReactNode;
  attributes?: ElementAttributes;
  isEditable?: boolean;
  showDragHandle?: boolean;
  showIcon?: boolean;
  // drag
  draggable?: boolean;
  dragSource?: ConnectDragSource;
  dragPreview?: ConnectDragPreview;
  // drop
  dropTarget?: ConnectDropTarget;
  dropDirection?: 'left' | 'right';
}

export const TableHeader = ({
  children,
  highlight = false,
  type = getStringType(),
  menu,
  attributes,
  isEditable = false,
  showIcon = true,
  showDragHandle = false,
  draggable = false,
  draggingOver = false,
  dragSource,
  dropTarget,
  dropDirection,
  dragPreview,
  onSelectColumn,
  onMouseEnter,
  onMouseLeave,
}: TableHeaderProps): ReturnType<FC> => {
  const Icon = getTypeIcon(type);
  const { color } = useContext(TableStyleContext);

  const thRef = useMergedRef(attributes?.ref, dropTarget);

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
      ref={thRef}
      data-highlight={highlight}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {isEditable && dropDirection === 'left' && (
        <ColumnDropLine dropDirection={dropDirection} />
      )}

      <div css={headerWrapperStyles}>
        {isEditable && draggable && dragSource && (
          <DropSourceAndTarget
            ref={dragSource}
            draggingOver={draggingOver}
            showDragHandle={showDragHandle}
            onSelectColumn={onSelectColumn}
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
          />
        )}
        <div ref={dragPreview} css={[childrenWrapperStyles]}>
          {children}
        </div>
        {menu}
        {showIcon && (
          <span contentEditable={false} css={columnTypeStyles}>
            <Icon />
          </span>
        )}
      </div>

      {isEditable && dropDirection === 'right' && (
        <ColumnDropLine dropDirection={dropDirection} />
      )}
    </th>
  );
};
