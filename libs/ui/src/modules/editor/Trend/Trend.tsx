/* eslint decipad/css-prop-named-variable: 0 */
import { useThemeFromStore } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { FC, ReactNode, useMemo } from 'react';
import { useSelected } from 'slate-react';
import {
  brand700,
  cssVar,
  p13Medium,
  p14Medium,
  p24Medium,
} from '../../../primitives';
import { AvailableSwatchColor, swatchesThemed } from '../../../utils';
import { ArrowUp2 } from 'libs/ui/src/icons';

// Contains TODO's

const bottomBarSize = 2;

const wrapperStyles = ({
  color,
  selected,
}: {
  color: string;
  selected: boolean;
}) => {
  const bgColor = selected
    ? cssVar('backgroundAccent')
    : cssVar('backgroundMain');

  const finalColor = cssVar('borderSubdued');
  // TODO: Fix gradient, assuming we want to keep it
  const gradient = `linear-gradient(${bgColor}, ${bgColor}), linear-gradient(to top, ${color} 0%, ${finalColor} 18.71%)`;

  return css({
    // Because `borderImage` with a linear gradient and `borderRadius` cannot
    // work together, we mimic a border by setting a linear gradient in the
    // background and clipping the content box.
    border: '1px solid transparent',
    borderRadius: '16px',
    backgroundImage: gradient,
    backgroundOrigin: 'border-box',
    backgroundClip: 'content-box, border-box',

    // Bottom side color bar.
    boxShadow: `0px ${bottomBarSize}px ${color}`,
    marginBottom: `${bottomBarSize}px`,
  });
};

const hiddenChildrenStyles = css({
  display: 'none',
});

interface TrendProps {
  children?: ReactNode;
  color?: AvailableSwatchColor;
}

export const Trend = ({
  children,
  color = 'Catskill',
}: TrendProps): ReturnType<FC> => {
  const [darkTheme] = useThemeFromStore();
  const baseSwatches = useMemo(() => swatchesThemed(darkTheme), [darkTheme]);

  const selected = useSelected();

  return (
    <div
      // TODO: Why is this here? Copied from VariableEditor.
      aria-roledescription="column-content"
      css={wrapperStyles({ color: baseSwatches[color].rgb, selected })}
    >
      <div css={{ padding: 16, overflow: 'hidden' }}>
        <div css={[p13Medium, { marginBottom: 8 }]}>Revenue per pet</div>
        <div css={[p24Medium, { color: cssVar('textHeavy'), marginBottom: 4 }]}>
          7.64
        </div>
        <div css={[p14Medium, { color: cssVar('textHeavy'), display: 'flex' }]}>
          <span css={{ color: brand700.hex, width: 16, height: 16 }}>
            <ArrowUp2 />
          </span>
          <span css={{ color: brand700.hex, display: 'inline-flex' }}>6%</span>{' '}
          vs last week
        </div>
      </div>

      <div css={hiddenChildrenStyles}>{children}</div>
    </div>
  );
};
