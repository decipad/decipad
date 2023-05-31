import type { FC } from 'react';
import { grey200, grey500, p13Medium } from '@decipad/ui';
import { css } from '@emotion/react';
import { Sparkles } from 'libs/ui/src/icons';

const containerCss = css({
  ...p13Medium,
  display: 'flex',
  gridGap: 6,
  alignItems: 'flex-end',
});

const sparklesSquareCss = css({
  width: 20,
  height: 20,
  background: grey200.rgb,
  display: 'flex',
  justifyContent: 'center',
  borderRadius: 4,
  svg: {
    width: 16,
    fill: grey500.rgb,
    stroke: grey500.rgb,
  },
});

type AIPanelTitleProps = { children: string };

export const AIPanelTitle: FC<AIPanelTitleProps> = ({ children }) => {
  return (
    <div css={containerCss}>
      <div css={sparklesSquareCss}>
        <Sparkles />
      </div>
      {children}
    </div>
  );
};
