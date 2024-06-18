/* eslint decipad/css-prop-named-variable: 0 */
import { FC, ReactNode } from 'react';
import { css } from '@emotion/react';
import { slimBlockWidth } from '../../../styles/editor-layout';

const borderColor = 'lightgrey';

export type LayoutColumnBorderMode = 'always' | 'hover' | 'never';

const itemStyles = (borderMode: LayoutColumnBorderMode) =>
  css({
    flexGrow: 1,
    flexBasis: `calc((${slimBlockWidth}px - 100%) * 999)`,
    borderWidth: '1px',
    borderStyle: borderMode === 'never' ? 'none' : 'solid',
    borderColor: borderMode === 'always' ? borderColor : 'transparent',
    transitionProperty: 'border-color',
    transitionDuration: '200ms',
    borderRadius: '0.5rem',
    // padding: borderMode === 'never' ? '0' : '0.75rem',
  });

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
