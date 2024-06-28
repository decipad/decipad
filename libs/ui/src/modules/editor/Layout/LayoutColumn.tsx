/* eslint decipad/css-prop-named-variable: 0 */
import { FC, ReactNode } from 'react';
import { css } from '@emotion/react';
import { slimBlockWidth } from '../../../styles/editor-layout';
import {
  componentCssVars,
  cssVar,
  shortAnimationDuration,
  transparencyHex,
} from 'libs/ui/src/primitives';
import { droppablePatternStyles } from 'libs/ui/src/styles/droppablePattern';
import { useThemeFromStore } from '@decipad/react-contexts';
import { swatchesThemed } from 'libs/ui/src/utils';
import { ConnectDropTarget } from 'react-dnd';

const borderColor = cssVar('borderDefault');

export type LayoutColumnBorderMode = 'always' | 'hover' | 'never';

const itemStyles = css({
  position: 'relative',
  flexGrow: 1,
  flexBasis: `calc((${slimBlockWidth}px - 100%) * 999)`,
  border: 'solid 1px transparent',
  borderRadius: '0.5rem',
});

const borderStyles = (borderMode: LayoutColumnBorderMode) =>
  css([
    borderMode !== 'never' && {
      transitionProperty: 'border-color',
      transitionDuration: shortAnimationDuration,
    },
    borderMode === 'hover' && {
      '[data-type="layout"]:hover &': {
        borderColor,
      },
    },
    borderMode === 'always' && {
      borderColor,
    },
  ]);

const dragOverStyles = css({
  /**
   * Can't use border, since increasing border width causes layout shift even
   * with box-sizing: border-box.
   */
  boxShadow: `0 0 0 2px ${componentCssVars('DropLineColor')}`,
});

const dropTargetStyles = css({
  position: 'absolute',
  top: 0,
  left: 0,
  bottom: 0,
  right: 0,
});

interface LayoutColumnProps {
  readonly children: ReactNode;
  readonly borderMode: LayoutColumnBorderMode;
  readonly isDragging: boolean;
  readonly isDragOver: boolean;
  readonly connectDropTarget: ConnectDropTarget;
}

export const LayoutColumn: FC<LayoutColumnProps> = ({
  children,
  borderMode,
  isDragging,
  isDragOver,
  connectDropTarget,
}) => {
  const [darkTheme] = useThemeFromStore();
  const { Catskill, Malibu } = swatchesThemed(darkTheme);

  const draggingStyles = isDragOver
    ? droppablePatternStyles(
        transparencyHex(Malibu.hex, 0.16),
        transparencyHex(Malibu.hex, 0.3)
      )
    : droppablePatternStyles(
        transparencyHex(Catskill.hex, 0.08),
        transparencyHex(Catskill.hex, 0.2)
      );

  return (
    <li
      css={[
        itemStyles,
        borderStyles(borderMode),
        isDragging && draggingStyles,
        isDragOver && dragOverStyles,
      ]}
    >
      {children}

      {isDragging && (
        /**
         * Attaching the drop target to the LI doesn't work, since the negative
         * margin used by the DraggableBlock inside the LI causes the LI to
         * receive pointer events when the cursor is in the gap to the left
         * of a column. Attach it to an absolutely positioned child of the LI
         * instead.
         */
        <div
          ref={connectDropTarget}
          css={dropTargetStyles}
          contentEditable={false}
        />
      )}
    </li>
  );
};
