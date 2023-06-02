/* eslint decipad/css-prop-named-variable: 0 */
import type { CellValueType } from '@decipad/editor-types';
import { ElementAttributes } from '@decipad/editor-types';
import { useThemeFromStore } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import {
  FC,
  MouseEvent,
  forwardRef,
  useCallback,
  useContext,
  useState,
} from 'react';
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
  grey200,
  grey100,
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

const columnStyles = css(p13Medium, {
  position: 'relative',

  minHeight: table.thMinHeight,
  paddingLeft: table.tdHorizontalPadding,
  paddingRight: '8px',
});

const headerWrapperStyles = css({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '6px',
  position: 'relative',

  ':hover .table-drag-handle': {
    display: 'block',
  },

  ':hover .table-caret': {
    opacity: 1,
  },

  ':hover .table-icon': {
    display: 'none',
  },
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
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textAlign: 'left',
  minWidth: '5px',
  padding: '0 4px',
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

const dropdownStyles = css({
  position: 'absolute',
  top: 30,

  backgroundColor: cssVar('backgroundColor'),
  padding: 5,
  border: `1px solid ${grey200.hex}`,
  borderRadius: '10px',
  zIndex: 4,
  boxShadow:
    '0px 1px 2px rgba(119, 126, 137, 0.02), 0px 2px 12px rgba(119, 126, 137, 0.08)',
});

const dropdownItemStyles = css({
  display: 'flex',
  justifyContent: 'flex-start',
  gap: '5px',
  padding: '7px 10px',
  borderRadius: '8px',
  cursor: 'pointer',
  transition: 'background-color 0.2s ease',

  ':hover': {
    backgroundColor: grey100.hex,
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
  handleMenuClick: (ev: MouseEvent) => void;
}

const DropSourceAndTarget = forwardRef<
  HTMLDivElement,
  DropSourceAndTargetProps
>(({ draggingOver, handleMenuClick }, ref) => {
  return (
    <div
      className="table-drag-handle"
      css={css([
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
      ])}
      ref={ref}
      contentEditable={false}
      onClick={handleMenuClick}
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
  onRemoveColumn?: () => void;
  onAddColRight: () => void;
  onAddColLeft: () => void;
  // drag
  draggable?: boolean;
  dragSource?: ConnectDragSource;
  dragPreview?: ConnectDragPreview;
  // drop
  dropTarget?: ConnectDropTarget;
  dropDirection?: 'left' | 'right';
  onSelectColumn?: () => void;
  error?: string;
}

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
  onAddColLeft,
  onAddColRight,
  onRemoveColumn,
  dragSource,
  dropTarget,
  dropDirection,
  onSelectColumn,
  error,
}: TableHeaderProps): ReturnType<FC> => {
  const Icon = getTypeIcon(type);

  const [darkTheme] = useThemeFromStore();
  const { color } = useContext(TableStyleContext);
  const baseSwatches = swatchesThemed(darkTheme);

  const thRef = useMergedRef(attributes?.ref, dropTarget);

  const [menuIsOpen, setMenuIsOpen] = useState(false);

  const handleMenuClick = useCallback(
    (ev: MouseEvent) => {
      if (onSelectColumn) {
        onSelectColumn();
      }
      setMenuIsOpen(!menuIsOpen);
      ev.stopPropagation();
      ev.preventDefault();
    },
    [menuIsOpen, onSelectColumn]
  );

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

      <div css={headerWrapperStyles}>
        <span css={{ width: '16px', height: '16px' }} contentEditable={false}>
          {isEditable && draggable && dragSource && !error && (
            <>
              <DropSourceAndTarget
                ref={dragSource}
                draggingOver={draggingOver}
                handleMenuClick={handleMenuClick}
              />

              {menuIsOpen && (
                <div css={dropdownStyles}>
                  <div
                    css={dropdownItemStyles}
                    onClick={() => {
                      onAddColLeft();
                      setMenuIsOpen(false);
                    }}
                  >
                    <span css={{ width: '16px', height: '16px' }}>
                      <AlignArrowLeft />
                    </span>
                    Insert column left
                  </div>
                  <div
                    css={dropdownItemStyles}
                    onClick={() => {
                      onAddColRight();
                      setMenuIsOpen(false);
                    }}
                  >
                    <span css={{ width: '16px', height: '16px' }}>
                      <AlignArrowRight />
                    </span>
                    Insert column right
                  </div>
                  <div
                    css={dropdownItemStyles}
                    onClick={() => {
                      onRemoveColumn?.();
                      setMenuIsOpen(false);
                    }}
                  >
                    <span css={{ width: '16px', height: '16px' }}>
                      <Delete />
                    </span>
                    Delete column
                  </div>
                </div>
              )}
            </>
          )}
          {showIcon && type.kind !== 'anything' && (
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
                <>
                  <span
                    contentEditable={false}
                    css={iconTypeStyles}
                    className="table-icon"
                  >
                    <Icon />
                  </span>
                </>
              )}
            </>
          )}
        </span>

        <div
          data-testid="table-column-name"
          css={[childrenWrapperStyles]}
          spellCheck={false}
        >
          {children}
        </div>
        {menu}
      </div>

      {isEditable && dropDirection === 'right' && (
        <ColumnDropLine dropDirection={dropDirection} />
      )}
    </th>
  );
};
