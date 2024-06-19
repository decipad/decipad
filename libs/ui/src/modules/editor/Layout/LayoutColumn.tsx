/* eslint decipad/css-prop-named-variable: 0 */
import { FC, ReactNode } from 'react';
import { css } from '@emotion/react';
import { slimBlockWidth } from '../../../styles/editor-layout';
import { cssVar, shortAnimationDuration } from 'libs/ui/src/primitives';

const borderColor = cssVar('borderDefault');

export type LayoutColumnBorderMode = 'always' | 'hover' | 'never';

const itemStyles = (borderMode: LayoutColumnBorderMode) =>
  css(
    {
      flexGrow: 1,
      flexBasis: `calc((${slimBlockWidth}px - 100%) * 999)`,
    },
    borderMode !== 'never' && {
      border: 'solid 1px transparent',
      borderRadius: '0.5rem',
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
    }
  );

interface LayoutColumnProps {
  readonly children: ReactNode;
  readonly borderMode: LayoutColumnBorderMode;
}

export const LayoutColumn: FC<LayoutColumnProps> = ({
  children,
  borderMode,
}) => {
  return <li css={itemStyles(borderMode)}>{children}</li>;
};
