import { FC, ReactNode } from 'react';
import { css } from '@emotion/react';
import { grey100, grey700, p15Medium } from '../../primitives';
import { Close } from '../../icons';

interface WrapperIntegrationModalDialogProps {
  children: ReactNode;
}

export const WrapperIntegrationModalDialog: FC<
  WrapperIntegrationModalDialogProps
> = ({ children }) => {
  return (
    <div css={wrapperStyles}>
      <div css={titleStyles}>
        <span>🐙 Import Data</span>
        <div css={iconStyles}>
          <Close />
        </div>
      </div>
      <hr css={dividerStyles} />
      {children}
    </div>
  );
};

const wrapperStyles = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  width: '740px',
  height: '650px',
  padding: '32px',
  gap: '12px',

  border: `1px solid ${grey100.hex}`,
  borderRadius: '12px',

  backgroundColor: 'white',
});

const titleStyles = css(p15Medium, {
  color: grey700.rgb,

  width: '100%',
  display: 'flex',
  justifyContent: 'space-between',
});

const iconStyles = css({
  width: '16px',
  height: '16px',
});

export const dividerStyles = css({
  width: '100%',
  border: `1px solid ${grey100.hex}`,
  borderRadius: '4px',
});
