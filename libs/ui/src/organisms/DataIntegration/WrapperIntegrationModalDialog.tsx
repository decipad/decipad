import { FC, ReactNode } from 'react';
import { css } from '@emotion/react';
import { grey100, grey700, p15Medium } from '../../primitives';
import { Close } from '../../icons';
import { Button } from '../../atoms';

interface WrapperIntegrationModalDialogProps {
  children: ReactNode;
  title: string;

  onConnect: () => void;
  isConnectShown?: boolean;
  isConnectDisabled?: boolean;
}

export const WrapperIntegrationModalDialog: FC<
  WrapperIntegrationModalDialogProps
> = ({
  title,
  isConnectShown = false,
  isConnectDisabled = false,
  onConnect,
  children,
}) => {
  return (
    <div css={wrapperStyles}>
      <div css={titleStyles}>
        <span>{title}</span>
        <div css={iconStyles}>
          <Close />
        </div>
      </div>
      <hr css={dividerStyles} />
      {children}
      <div css={bottomBarStyles}>
        <div>
          <Button type="primary">Abort</Button>
        </div>
        <div>
          <Button type="text">Contact Support</Button>
        </div>
        {isConnectShown && (
          <div css={connectStyles}>
            <Button
              type="primaryBrand"
              disabled={isConnectDisabled}
              onClick={onConnect}
            >
              Connect
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

const wrapperStyles = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  width: '740px',
  height: '600px',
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

const bottomBarStyles = css({
  marginTop: 'auto',
  width: '100%',

  display: 'flex',
  gap: '20px',
});

const connectStyles = css({
  marginLeft: 'auto',
});
