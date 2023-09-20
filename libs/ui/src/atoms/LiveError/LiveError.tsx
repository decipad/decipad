/* eslint decipad/css-prop-named-variable: 0 */
import { isFlagEnabled } from '@decipad/feature-flags';
import { noop } from '@decipad/utils';
import { ComponentProps, FC } from 'react';
import * as icons from '../../icons';
import { CodeError } from '../CodeError/CodeError';
import { TextAndIconButton } from '../TextAndIconButton/TextAndIconButton';
import { Tooltip } from '../Tooltip/Tooltip';
import { css } from '@emotion/react';
import { cssVar } from '@decipad/ui';

interface LiveErrorProps {
  error: Error;
  errorURL?: string;
  onRetry?: () => void;
  onAuthenticate?: () => void;
}

type IconInfo = Pick<ComponentProps<typeof TextAndIconButton>, 'color'> & {
  icon: React.ReactNode;
};

interface ErrorIcons {
  [key: string]: IconInfo;
}

const errIcons: ErrorIcons = {
  'Could not find the result': {
    icon: (
      <CodeError
        message={"We don't support importing this block type yet"}
        url={'/docs/'}
        variant="smol"
      />
    ),
    color: 'red',
  },
  'Failed to fetch': {
    icon: <icons.Refresh />,
    color: 'default',
  },
  'connect ENETUNREACH 2': {
    icon: (
      <CodeError
        message={"We don't support importing this block type yet"}
        url={'/docs/'}
        variant="smol"
      />
    ),
    color: 'default',
  },
};

const permissionDeniedMessageMatchers = ['permission', 'auth', 'forbidden'];

const isPermissionError = (err: Error): boolean => {
  const message = err.message.toLocaleLowerCase();
  return !!permissionDeniedMessageMatchers.find((matcher) =>
    message.includes(matcher)
  );
};

export const LiveError: FC<LiveErrorProps> = ({
  error,
  errorURL = '/docs/',
  onRetry = noop,
  onAuthenticate = noop,
}) => {
  console.error(error.message);
  const isPermissionErr = isPermissionError(error);
  const isFailedAuth = isFlagEnabled('INTEGRATIONS_AUTH') && isPermissionErr;

  const action = isFailedAuth ? onAuthenticate : onRetry;

  const defaultErr = (
    <CodeError
      message={error.message || "There's an error in the source document"}
      defaultDocsMessage={'Go to source'}
      url={errorURL}
      variant="smol"
    />
  );
  const errMsg = error.message || '';
  const specialErrs = Object.keys(errIcons);
  const maybeMatchErr = specialErrs.find((thing) => errMsg.includes(thing));
  const { icon, color } = isPermissionErr
    ? ({ icon: <icons.Google />, color: 'default' } as IconInfo)
    : maybeMatchErr
    ? errIcons[maybeMatchErr]
    : ({
        icon: defaultErr,
        color: 'red',
      } as IconInfo);

  const retryButton = (
    <TextAndIconButton
      color={color}
      iconPosition="left"
      text="Retry"
      onClick={action}
      animateIcon={!isFailedAuth}
      disabled={isFailedAuth}
    >
      {icon}
    </TextAndIconButton>
  );

  const connectButtonStyles = css({
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
    padding: '1px',
    height: '40px',
    border: `1px solid ${cssVar('borderSubdued')}`,
    backgroundColor: 'white',
    fontFamily: '"Roboto", "Helvetica Neue", sans-serif',
    color: 'rgba(0, 0, 0, 0.54)',
    fontSize: '14px',
    fontWeight: 500,
    lineHeight: '20px',
    borderRadius: '4px',
    cursor: 'pointer',
  });

  const connectButtonIconStyles = css({
    height: '38px',
    width: '38px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    borderRadius: '4px',

    '& > svg': {
      height: '18px',
      width: '18px',
    },
  });

  const connectButton = (
    <button onClick={action} css={connectButtonStyles}>
      <span
        css={{
          height: '38px',
          width: '38px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'white',
          borderRadius: '4px',
        }}
      >
        {icon}
      </span>
      <span>Sign in with Google</span>
    </button>
  );

  return isFailedAuth ? (
    <Tooltip hoverOnly trigger={<span>{connectButton}</span>}>
      Sorry, we can't access your private document right now. We are waiting for
      google to approve our app.
    </Tooltip>
  ) : (
    connectButton
  );
};
