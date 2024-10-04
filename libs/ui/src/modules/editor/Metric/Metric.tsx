/* eslint decipad/css-prop-named-variable: 0 */
import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { useSelected } from 'slate-react';
import {
  componentCssVars,
  cssVar,
  p13Medium,
  p14Medium,
  p24Medium,
} from '../../../primitives';
import { AvailableSwatchColor } from '../../../utils';
import { ArrowUp2 } from 'libs/ui/src/icons';

// Contains TODO's

const bottomBarSize = 2;

const wrapperStyles = css({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  gap: 4,
  padding: 16,

  border: `1px solid ${cssVar('borderSubdued')}`,
  borderRadius: '16px',

  // Bottom side color bar.
  boxShadow: `0px ${bottomBarSize}px ${cssVar('borderSubdued')}`,
  marginBottom: `${bottomBarSize}px`,
});

const selectedStyles = css({ backgroundColor: cssVar('backgroundAccent') });

const hiddenChildrenStyles = css({
  display: 'none',
});

interface MetricProps {
  children?: ReactNode;
  // TODO: Do something with color
  color?: AvailableSwatchColor;
  fullHeight?: boolean;
}

export const Metric = ({
  children,
  fullHeight,
}: MetricProps): ReturnType<FC> => {
  const selected = useSelected();

  const trendColor = componentCssVars('TrendUpGreenColor');

  return (
    <div
      // TODO: Why is this here? Copied from VariableEditor.
      aria-roledescription="column-content"
      css={[
        wrapperStyles,
        selected && selectedStyles,
        fullHeight && { height: '100%' },
      ]}
    >
      <div css={[p13Medium, { marginBottom: 4 }]}>Revenue per pet</div>
      <div css={[p24Medium, { color: cssVar('textHeavy') }]}>7.64</div>
      <div css={[p14Medium, { color: cssVar('textHeavy'), display: 'flex' }]}>
        <span css={{ color: trendColor, width: 16, height: 16 }}>
          <ArrowUp2 />
        </span>
        <span css={{ color: trendColor, display: 'inline-flex' }}>6%</span> vs
        last week
      </div>

      <div css={hiddenChildrenStyles}>{children}</div>
    </div>
  );
};
