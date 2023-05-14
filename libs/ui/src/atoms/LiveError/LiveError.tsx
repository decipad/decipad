import { isFlagEnabled } from '@decipad/feature-flags';
import { noop } from '@decipad/utils';
import { Refresh } from 'libs/ui/src/icons';
import { FC } from 'react';
import { CodeError } from '../CodeError/CodeError';
import { TextAndIconButton } from '../TextAndIconButton/TextAndIconButton';

interface LiveErrorProps {
  error: Error;
  errorURL: string;
  onRetry?: () => void;
  onAuthenticate?: () => void;
}

const permissionDeniedMessageMatchers = ['permission', 'auth', 'forbidden'];

const isPermissionError = (err: Error): boolean => {
  const message = err.message.toLocaleLowerCase();
  return !!permissionDeniedMessageMatchers.find((matcher) =>
    message.includes(matcher)
  );
};

export const LiveError: FC<LiveErrorProps> = ({
  error,
  errorURL,
  onRetry = noop,
  onAuthenticate = noop,
}) => {
  console.error(error.message);
  const isFailedAuth =
    isFlagEnabled('INTEGRATIONS_AUTH') && isPermissionError(error);
  const label = isFailedAuth ? 'Authenticate' : 'Retry';
  const action = isFailedAuth ? onAuthenticate : onRetry;
  const errIcons = {
    'Could not find the result': {
      icon: (
        <CodeError
          message={"We don't support importing this block type yet"}
          url={'/docs/'}
          variant="smol"
        />
      ),
      bgColor: 'red',
    },
    'Failed to fetch': {
      icon: <Refresh />,
      bgColor: 'default',
    },
    'connect ENETUNREACH 2': {
      icon: (
        <CodeError
          message={"We don't support importing this block type yet"}
          url={'/docs/'}
          variant="smol"
        />
      ),
      bgColor: 'default',
    },
  };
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
  const { icon, bgColor } = maybeMatchErr
    ? errIcons[maybeMatchErr]
    : {
        icon: defaultErr,
        bgColor: 'red',
      };
  return (
    <TextAndIconButton
      color={bgColor}
      iconPosition="left"
      text={label}
      onClick={action}
    >
      {icon}
    </TextAndIconButton>
  );
};
