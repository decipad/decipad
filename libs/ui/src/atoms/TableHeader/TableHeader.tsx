/* eslint decipad/css-prop-named-variable: 0 */
import type { CellValueType } from '@decipad/editor-types';
import { ElementAttributes } from '@decipad/editor-types';
import { useThemeFromStore } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { FC, MouseEvent, forwardRef, useContext, useRef } from 'react';
import {
  ConnectDragPreview,
  ConnectDragSource,
  ConnectDropTarget,
} from 'react-dnd';
import { useMergedRef } from '../../hooks/index';
import { DragHandle as DragHandleIcon, Warning } from '../../icons';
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
import { characterLimitStyles } from '../../styles/results';

const columnStyles = css(p13Medium, {
  position: 'relative',
  minHeight: table.thMinHeight,
  paddingLeft: table.tdHorizontalPadding,
});

const headerWrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
  minHeight: '30px',
  width: '100%',
  gap: '6px',
  position: 'relative',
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
  whiteSpace: 'normal',
  overflow: 'hidden',
  textAlign: 'left',
  minWidth: '5px',
  padding: '0 4px',
  borderRadius: '6px',
  mixBlendMode: 'luminosity',
});

const dragHandleStyles = css({
  width: '8px',
  height: 9,
  transform: 'translateY(50%)',
  display: 'block',
  margin: 'auto',
  cursor: 'grab',
  pointerEvents: 'all',
  marginTop: 0,
  mixBlendMode: 'luminosity',
  'svg > rect': {
    fill: 'transparent',
  },
});

const DragHandle = () => {
  return (
    <button css={dragHandleStyles} contentEditable={false}>
      <DragHandleIcon />
    </button>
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
      css={css([
        columnTypeStyles,
        {
          pointerEvents: draggingOver ? 'all' : 'none', // IMPORTANT!
          height: '18px',
          width: '18px',
          display: 'flex',
          alignItems: 'center',
          borderRadius: '6px',
          ':hover': {
            background: dragHandleHighlight,
          },
        },
      ])}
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
  // drag
  draggable?: boolean;
  dragSource?: ConnectDragSource;
  dragPreview?: ConnectDragPreview;
  // drop
  dropTarget?: ConnectDropTarget;
  dropDirection?: 'left' | 'right';
  error?: string;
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
  dragSource,
  dropTarget,
  dropDirection,
  onSelectColumn,
  error,
}: TableHeaderProps): ReturnType<FC> => {
  const tempWidth = useRef<number | undefined>(undefined);

  const Icon = getTypeIcon(type);

  const [darkTheme] = useThemeFromStore();
  const { color } = useContext(TableStyleContext);
  const baseSwatches = swatchesThemed(darkTheme);

  const thRef = useMergedRef(attributes?.ref, dropTarget);

  // const savedWidth = usePathMutatorCallback(useTEditorRef(), useNodePath())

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

  return (
    <th
      {...attributes}
      css={[
        columnStyles,
        thStyles(color as AvailableSwatchColor, darkTheme, baseSwatches),
      ]}
      ref={thRef}
      data-highlight={highlight}
      contentEditable={isEditable}
    >
      {isEditable && dropDirection === 'left' && (
        <ColumnDropLine dropDirection={dropDirection} />
      )}
      <div
        css={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between',
        }}
      >
        <div css={[headerWrapperStyles, { width: tempWidth.current ?? width }]}>
          {isEditable && draggable && dragSource && (
            <DropSourceAndTarget
              ref={dragSource}
              draggingOver={draggingOver}
              onSelectColumn={onSelectColumn}
            />
          )}
          {showIcon && (
            <>
              {error ? (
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
              ) : (
                <span contentEditable={false} css={iconTypeStyles}>
                  <Icon />
                </span>
              )}
            </>
          )}
          <div
            css={[childrenWrapperStyles, characterLimitStyles]}
            data-testid="table-column-name"
            spellCheck={false}
          >
            {children}
          </div>
        </div>
        {menu}
        <span
          onMouseDown={handleResize}
          contentEditable={false}
          css={{
            height: '30px',
            width: '3px',
            cursor: 'col-resize',
          }}
        ></span>
      </div>

      {isEditable && dropDirection === 'right' && (
        <ColumnDropLine dropDirection={dropDirection} />
      )}
    </th>
  );
};
