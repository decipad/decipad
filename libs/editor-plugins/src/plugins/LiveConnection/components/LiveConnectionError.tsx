import { FC } from 'react';
import { Button, CodeError } from '@decipad/ui';
import { css } from '@emotion/react';

const liveConnectionErrorWrapperStyles = css({
  display: 'flex',
  flexDirection: 'row',
  gap: '8px',
});

interface LiveConnectionErrorProps {
  error: Error;
  errorURL: string;
  onRetry: () => void;
  onAuthenticate: () => void;
}

export const LiveConnectionError: FC<LiveConnectionErrorProps> = ({
  error,
  errorURL,
  onRetry,
  onAuthenticate,
}) => {
  return (
    <div css={liveConnectionErrorWrapperStyles}>
      {error.message?.includes('Could not find the result') ? (
        <CodeError
          message={"We don't support importing this block type yet"}
          url={'/docs/'}
        />
      ) : (
        <>
          <CodeError
            message={error.message || "There's an error in the source document"}
            defaultDocsMessage={'Go to source'}
            url={errorURL}
          />
        </>
      )}
      <Button onClick={onRetry}>Retry</Button>
      <Button onClick={onAuthenticate}>Authenticate</Button>
    </div>
  );
};
