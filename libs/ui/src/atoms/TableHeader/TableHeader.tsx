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
  AlignArrowLeft,
  AlignArrowRight,
  Delete,
  DragHandle as DragHandleIcon,
  Warning,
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
import DropdownMenu from '../DropdownMenu/DropdownMenu';
import { Tooltip } from '../Tooltip/Tooltip';

const columnStyles = css(p13Medium, {
  position: 'relative',
  minHeight: table.thMinHeight,
  padding: `${table.tdVerticalPadding} ${table.tdHorizontalPadding}`,

  ':hover .table-drag-handle': {
    display: 'block',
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
const tableHeaderStyles = css({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '5px',
  width: '100%',
});

const tableHeaderMenuStyles = css({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
});

const tableHeaderIconStyles = css({ width: '16px', height: '16px' });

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
  width?: number;
  setWidth?: (width: number) => void;
  readonly children?: React.ReactNode;
  readonly highlight?: boolean;
  readonly type?: CellValueType;
  readonly menu?: React.ReactNode;
  readonly attributes?: ElementAttributes;
  readonly isEditable?: boolean;
  readonly showIcon?: boolean;
  readonly isLiveResult?: boolean;
  readonly onRemoveColumn?: () => void;
  readonly onAddColRight?: () => void;
  readonly onAddColLeft?: () => void;
  // drag
  readonly draggable?: boolean;
  readonly dragSource?: ConnectDragSource;
  readonly dragPreview?: ConnectDragPreview;
  // drop
  readonly dropTarget?: ConnectDropTarget;
  readonly dropDirection?: 'left' | 'right';
  readonly onSelectColumn?: () => void;
  readonly error?: string;
  readonly isFirst?: boolean;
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
  isLiveResult = false,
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
        isLiveResult && {
          ':hover .table-icon': {
            display: 'block',
          },
        },
      ]}
      ref={thRef}
      data-highlight={highlight}
      contentEditable={isEditable}
    >
      {(isEditable || isLiveResult) && dropDirection === 'left' && (
        <ColumnDropLine dropDirection={dropDirection} />
      )}

      <div css={[headerWrapperStyles, { width: tempWidth.current ?? width }]}>
        <div css={tableHeaderStyles}>
          <span css={tableHeaderIconStyles} contentEditable={false}>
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
              width && { maxWidth: tempWidth.current ?? width - 40 },
            ]}
            spellCheck={false}
          >
            {children}
          </div>
        </div>

        <div css={tableHeaderMenuStyles} contentEditable={false}>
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

      {(isEditable || isLiveResult) && dropDirection === 'right' && (
        <ColumnDropLine dropDirection={dropDirection} />
      )}
    </th>
  );
};
