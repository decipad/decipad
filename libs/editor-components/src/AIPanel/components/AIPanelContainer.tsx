import { grey200 } from '@decipad/ui';
import { css } from '@emotion/react';
import { Close } from 'libs/ui/src/icons';
import { ReactNode } from 'react';

export const logoLhsOffset = 26;

const container = css({
  border: `solid 1px ${grey200.rgb}`,
  padding: 16,
  borderRadius: 10,
  boxShadow: `0px 2px 24px -4px rgba(36, 36, 41, 0.06)`,
  marginBottom: 16,
});

export const AIPanelContainer = ({
  children,
  toggle,
}: {
  children: ReactNode;
  toggle: () => void;
}) => {
  return (
    <div css={container}>
      <button
        onClick={toggle}
        css={css({
          width: 16,
          float: 'right',
          marginTop: -6,
        })}
      >
        <Close />
      </button>
      {children}
    </div>
  );
};
