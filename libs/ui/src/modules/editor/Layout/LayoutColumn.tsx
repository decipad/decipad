/* eslint decipad/css-prop-named-variable: 0 */
import { ReactNode, forwardRef } from 'react';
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

const borderColor = cssVar('borderDefault');

export type LayoutColumnBorderMode = 'always' | 'hover' | 'never';

const itemStyles = css({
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

interface LayoutColumnProps {
  readonly children: ReactNode;
  readonly borderMode: LayoutColumnBorderMode;
  readonly isDragging: boolean;
  readonly isDragOver: boolean;
}

export const LayoutColumn = forwardRef<HTMLLIElement, LayoutColumnProps>(
  ({ children, borderMode, isDragging, isDragOver }, ref) => {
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
        ref={ref}
        css={[
          itemStyles,
          borderStyles(borderMode),
          isDragging && draggingStyles,
          isDragOver && dragOverStyles,
        ]}
      >
        {children}
      </li>
    );
  }
);
