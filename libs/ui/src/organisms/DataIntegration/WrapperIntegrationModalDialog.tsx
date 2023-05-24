import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { Button } from '../../atoms';
import { Close } from '../../icons';
import { cssVar, p15Medium } from '../../primitives';

type Stages =
  | 'pick-integration-type'
  | 'pick-source'
  | 'connect'
  | 'create-query'
  | 'map';

interface WrapperIntegrationModalDialogProps {
  children: ReactNode;

  title: string;

  showTabs: boolean;
  tabStage?: Stages;
  onTabClick?: (s: Stages) => void;

  onBack: () => void;
  onContinue: () => void;

  isConnectDisabled: boolean;
}

export const WrapperIntegrationModalDialog: FC<
  WrapperIntegrationModalDialogProps
> = ({
  title,
  onContinue: onConnect,
  onBack: onAbort,
  isConnectDisabled = false,
  showTabs = false,
  tabStage = 'pick-source',
  onTabClick = noop,
  children,
}) => {
  return (
    <div css={wrapperStyles}>
      <div css={titleWrapperStyles}>
        <div css={titleStyles}>{title}</div>
        {showTabs && (
          <div css={tabStyles}>
            <div
              onClick={() => onTabClick('connect')}
              {...(tabStage === 'connect' && { 'aria-selected': true })}
            >
              Connection
            </div>
            <div
              onClick={() => onTabClick('map')}
              {...(tabStage === 'map' && { 'aria-selected': true })}
            >
              Preview
            </div>
          </div>
        )}
        <div css={iconStyles}>
          <div role="button" onClick={onAbort}>
            <Close />
          </div>
        </div>
      </div>
      <div css={childrenStyles}>{children}</div>
      {showTabs && (
        <div css={bottomBarStyles}>
          <div>
            <Button type="secondary" onClick={onAbort}>
              Back
            </Button>
          </div>
          <div css={connectStyles}>
            <Button
              type="primaryBrand"
              disabled={isConnectDisabled}
              onClick={onConnect}
            >
              Continue
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

const wrapperStyles = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  width: '740px',
  height: '600px',
  maxHeight: '600px',
  padding: '32px',
  gap: '20px',

  border: `1px solid ${cssVar('highlightColor')}`,
  borderRadius: '12px',

  backgroundColor: cssVar('backgroundColor'),
});

const tabStyles = css({
  display: 'flex',
  cursor: 'pointer',
  div: {
    padding: '8px 10px',
    borderTopLeftRadius: '6px',
    borderTopRightRadius: '6px',
    borderBottom: `1px solid ${cssVar('strongerHighlightColor')}`,
  },
  'div[aria-selected]': {
    borderWidth: '1px 1px 0px 1px',
    borderStyle: 'solid',
    borderColor: cssVar('strongerHighlightColor'),
  },
});

const titleWrapperStyles = css(p15Medium, {
  color: cssVar('normalTextColor'),
  height: '30px',

  width: '100%',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'end',
});

const titleStyles = css({
  lineHeight: '30px',
  flexShrink: 0,
  paddingLeft: '5px',
  paddingRight: '15px',
  borderBottom: `1px solid ${cssVar('strongerHighlightColor')}`,
});

const iconStyles = css({
  marginLeft: 'auto',

  height: '30px',
  width: '100%',

  display: 'flex',
  alignItems: 'center',
  justifyContent: 'end',
  borderBottom: `1px solid ${cssVar('strongerHighlightColor')}`,

  div: {
    width: '16px',
    height: '16px',
  },
});

const childrenStyles = css({
  width: '100%',
});

export const dividerStyles = css({
  width: '100%',
  border: `1px solid ${cssVar('highlightColor')}`,
  borderRadius: '4px',
});

const bottomBarStyles = css({
  width: '100%',

  marginTop: 'auto',
  display: 'flex',
  gap: '20px',
});

const connectStyles = css({
  display: 'flex',
  gap: '20px',
  marginLeft: 'auto',
});
