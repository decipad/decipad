/* eslint decipad/css-prop-named-variable: 0 */
import { ReactNode, forwardRef } from 'react';
import { css } from '@emotion/react';
import { slimBlockWidth } from '../../../styles/editor-layout';
import {
  componentCssVars,
  cssVar,
  shortAnimationDuration,
} from 'libs/ui/src/primitives';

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
  readonly isDragOver: boolean;
}

export const LayoutColumn = forwardRef<HTMLLIElement, LayoutColumnProps>(
  ({ children, borderMode, isDragOver }, ref) => {
    return (
      <li
        ref={ref}
        css={[
          itemStyles,
          borderStyles(borderMode),
          isDragOver && dragOverStyles,
        ]}
      >
        {children}
      </li>
    );
  }
);
