import { grey200, grey500, p13Medium } from '@decipad/ui';
import { css } from '@emotion/react';
import { Sparkles } from 'libs/ui/src/icons';

export const AIPanelTitle = ({ children }: { children: string }) => {
  return (
    <div
      css={css({
        ...p13Medium,
        display: 'flex',
        gridGap: 6,
        alignItems: 'flex-end',
      })}
    >
      <div
        css={css({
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
        })}
      >
        <Sparkles />
      </div>
      {children}
    </div>
  );
};
