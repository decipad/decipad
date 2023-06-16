/* eslint decipad/css-prop-named-variable: 0 */
import type { CellValueType } from '@decipad/editor-types';
import { ElementAttributes } from '@decipad/editor-types';
import {
  useEditorTableContext,
  useThemeFromStore,
} from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { noop } from '@decipad/utils';
import { FC, MouseEvent, forwardRef, useContext, useRef } from 'react';
import {
  ConnectDragPreview,
  ConnectDragSource,
  ConnectDropTarget,
} from 'react-dnd';
import { useMergedRef } from '../../hooks/index';
import {
  DragHandle as DragHandleIcon,
  Warning,
  AlignArrowLeft,
  AlignArrowRight,
  Delete,
} from '../../icons';
import {
  cssVar,
  dragHandleHighlight,
  p13Medium,
  strongOpacity,
  transparency,
} from '../../primitives';
import { table } from '../../styles';
import {
  AvailableSwatchColor,
  Swatch,
  TableStyleContext,
  getStringType,
  getTypeIcon,
  swatchesThemed,
} from '../../utils';
import { ColumnDropLine } from '../DropLine/ColumnDropLine';
import { Tooltip } from '../Tooltip/Tooltip';
import DropdownMenu from '../DropdownMenu/DropdownMenu';

const columnStyles = css(p13Medium, {
  position: 'relative',
  minHeight: table.thMinHeight,
  padding: `${table.tdVerticalPadding} ${table.tdHorizontalPadding}`,

  ':hover .table-drag-handle': {
    display: 'block',
  },

  ':hover .table-caret': {
    opacity: 1,
  },
});

const headerWrapperStyles = css({
  position: 'relative',
  display: 'flex',
  justifyContent: 'space-between',
  // width: '100%',
});

const columnTypeStyles = css({
  display: 'inline-block',
  width: '16px',
  height: '16px',
});

const iconTypeStyles = css(columnTypeStyles, {
  svg: {
    width: '16px',
    height: '16px',
  },
});

const childrenWrapperStyles = css({
  overflow: 'hidden',
  borderRadius: '6px',
  mixBlendMode: 'luminosity',
});

const dragHandleStyles = css({
  width: 9,
  height: 9,
  transform: 'translateY(50%)',
  display: 'block',
  margin: 'auto',
  pointerEvents: 'all',
  marginTop: 0,
  mixBlendMode: 'luminosity',
  'svg > rect': {
    fill: 'transparent',
  },
});

const DragHandle = () => {
  return (
    <div css={dragHandleStyles} contentEditable={false}>
      <DragHandleIcon />
    </div>
  );
};

interface DropSourceAndTargetProps {
  draggingOver: boolean;
  onSelectColumn?: () => void;
}

const DropSourceAndTarget = forwardRef<
  HTMLDivElement,
  DropSourceAndTargetProps
>(({ draggingOver, onSelectColumn }, ref) => {
  return (
    <div
      className="table-drag-handle"
      css={[
        columnTypeStyles,
        {
          pointerEvents: !draggingOver ? 'all' : 'none', // IMPORTANT!
          width: '16px',
          height: '16px',
          display: 'none',
          borderRadius: '6px',
          cursor: 'grab',
          ':hover': {
            background: dragHandleHighlight,
          },
        },
      ]}
      ref={ref}
      contentEditable={false}
      onClick={onSelectColumn}
    >
      <DragHandle />
    </div>
  );
});

const thStyles = (
  color: AvailableSwatchColor,
  darkMode: boolean,
  baseSwatches: Swatch
) =>
  css({
    backgroundColor: color
      ? transparency(baseSwatches[color as AvailableSwatchColor], strongOpacity)
          .rgba
      : cssVar('strongHighlightColor'),
    // Keep hover effect when hovered, focused or the dropdown menu is opened.
    '&:hover, &:focus-within, &[data-highlight="true"]': {
      backgroundColor:
        color && swatchesThemed(darkMode)[color as AvailableSwatchColor].rgb,
    },

    boxShadow:
      color &&
      `inset 0px -2px 0px ${baseSwatches[color as AvailableSwatchColor].rgb}`,
  });
export interface TableHeaderProps extends Partial<DropSourceAndTargetProps> {
  children?: React.ReactNode;
  highlight?: boolean;
  type?: CellValueType;
  menu?: React.ReactNode;
  attributes?: ElementAttributes;
  isEditable?: boolean;
  showIcon?: boolean;
  width?: number;
  setWidth?: (width: number) => void;
  onRemoveColumn?: () => void;
  onAddColRight?: () => void;
  onAddColLeft?: () => void;
  // drag
  draggable?: boolean;
  dragSource?: ConnectDragSource;
  dragPreview?: ConnectDragPreview;
  // drop
  dropTarget?: ConnectDropTarget;
  dropDirection?: 'left' | 'right';
  onSelectColumn?: () => void;
  error?: string;
  isFirst?: boolean;
}

export const TableHeader = ({
  children,
  highlight = false,
  type = getStringType(),
  menu,
  width,
  setWidth,
  attributes,
  isEditable = false,
  showIcon = true,
  draggable = false,
  draggingOver = false,
  onAddColLeft,
  onAddColRight,
  onRemoveColumn,
  dragSource,
  dropTarget,
  dropDirection,
  onSelectColumn,
  isFirst,
  error,
}: TableHeaderProps): ReturnType<FC> => {
  const tempWidth = useRef<number | undefined>(undefined);

  const Icon = getTypeIcon(type);
  const [darkTheme] = useThemeFromStore();
  const { color } = useContext(TableStyleContext);
  const baseSwatches = swatchesThemed(darkTheme);

  const editorTableContext = useEditorTableContext();
  const { length } = editorTableContext.cellTypes;

  const thRef = useMergedRef(attributes?.ref, dropTarget);

  const handleResize = (mouseDownEvent: MouseEvent) => {
    mouseDownEvent.preventDefault();
    mouseDownEvent.stopPropagation();

    const startSize = tempWidth.current ?? width ?? 150;
    const startPosition = mouseDownEvent.pageX;

    const onMouseMove = (mouseMoveEvent: MouseEvent) => {
      const newWidth = startSize - startPosition + mouseMoveEvent.pageX;
      if (newWidth < 50) return;
      tempWidth.current = newWidth;
    };

    const onMouseUp = () => {
      // @ts-ignore
      document.body.removeEventListener('mousemove', onMouseMove);
      if (tempWidth.current) setWidth?.(tempWidth.current);
      tempWidth.current = undefined;
    };

    // @ts-ignore
    document.body.addEventListener('mousemove', onMouseMove);
    document.body.addEventListener('mouseup', onMouseUp, { once: true });
  };
  const columOptionItems = [
    {
      label: 'Add column left',
      onClick: onAddColLeft,
      icon: <AlignArrowLeft />,
      disabled: isFirst,
    },
    {
      label: 'Add column right',
      onClick: onAddColRight,
      icon: <AlignArrowRight />,
      disabled: isFirst,
    },
    {
      label: 'Remove column',
      onClick: onRemoveColumn,
      icon: <Delete />,
      disabled: length === 1,
    },
  ];

  return (
    <th
      {...attributes}
      data-testid="table-header"
      css={[
        columnStyles,
        thStyles(color as AvailableSwatchColor, darkTheme, baseSwatches),
        isEditable && {
          ':hover .table-icon': {
            display: 'none',
          },
        },
      ]}
      ref={thRef}
      data-highlight={highlight}
      contentEditable={isEditable}
    >
      {isEditable && dropDirection === 'left' && (
        <ColumnDropLine dropDirection={dropDirection} />
      )}

      <div css={[headerWrapperStyles, { width: tempWidth.current ?? width }]}>
        <div
          css={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: '5px',
            width: '100%',
          }}
        >
          <span css={{ width: '16px', height: '16px' }} contentEditable={false}>
            {draggable && dragSource && !error && isEditable && (
              <DropdownMenu
                items={columOptionItems}
                testId="table-add-remove-column-button"
                trigger={
                  <DropSourceAndTarget
                    ref={dragSource}
                    draggingOver={draggingOver}
                    onSelectColumn={onSelectColumn}
                  />
                }
              />
            )}

            {error && (
              <Tooltip
                hoverOnly
                trigger={
                  <span contentEditable={false} css={iconTypeStyles}>
                    <Warning />
                  </span>
                }
              >
                {type.kind !== 'table-formula'
                  ? error
                  : "There's a problem with your formulas"}
              </Tooltip>
            )}

            {showIcon && !error && (
              <span
                contentEditable={false}
                css={iconTypeStyles}
                className="table-icon"
              >
                <Icon />
              </span>
            )}
          </span>

          <div
            data-testid="table-column-name"
            css={[
              childrenWrapperStyles,
              { maxWidth: tempWidth.current ?? width - 40 },
            ]}
            spellCheck={false}
          >
            {children}
          </div>
        </div>

        <div
          css={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: '5px',
            width: '30px',
          }}
          contentEditable={false}
        >
          {menu}
          <span
            onMouseDown={isEditable ? handleResize : noop}
            contentEditable={false}
            css={{
              position: 'absolute',
              right: `-${table.tdHorizontalPadding}`,
              height: table.thMinHeight,
              width: '5px',
              cursor: 'col-resize',
            }}
          ></span>
        </div>
      </div>

      {isEditable && dropDirection === 'right' && (
        <ColumnDropLine dropDirection={dropDirection} />
      )}
    </th>
  );
};
