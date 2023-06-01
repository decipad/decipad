import type { FC } from 'react';
import { grey200 } from '@decipad/ui';
import { css } from '@emotion/react';
import { Close } from 'libs/ui/src/icons';
import { ReactNode } from 'react';

export const logoLhsOffset = 26;

const containerCss = css({
  border: `solid 1px ${grey200.rgb}`,
  padding: 16,
  borderRadius: 10,
  boxShadow: `0px 2px 24px -4px rgba(36, 36, 41, 0.06)`,
  marginBottom: 16,
});

const closeButton = css({
  width: 16,
  float: 'right',
  marginTop: -6,
});

type AIPanelContainerProps = {
  children: ReactNode;
  toggle: () => void;
};

export const AIPanelContainer: FC<AIPanelContainerProps> = ({
  children,
  toggle,
}) => {
  return (
    <div css={containerCss}>
      <button onClick={toggle} css={closeButton}>
        <Close />
      </button>
      {children}
    </div>
  );
};
