import { FC, useEffect, useMemo } from 'react';
import { ErrorBoundary } from '@sentry/react';
import { atoms } from '@decipad/ui';

interface FallbackProps {
  error: Error;
  componentStack: string | null;
}

const Fallback: FC<FallbackProps> = ({
  error,
  componentStack,
}: FallbackProps) => {
  const message = useMemo<string>(
    () =>
      `Unexpected error: ${error.message} in ${
        componentStack?.split('\n').filter(Boolean)[0]
      }`,
    [componentStack, error.message]
  );
  useEffect(() => {
    console.error(error);
  }, [error]);
  return <atoms.ErrorMessage message={message}></atoms.ErrorMessage>;
};

export function GlobalErrorHandler({
  children,
}: {
  children: JSX.Element;
}): ReturnType<FC> {
  return (
    <ErrorBoundary
      fallback={(props) => <Fallback {...props} />}
      showDialog={process.env.NODE_ENV === 'production'}
    >
      {children}
    </ErrorBoundary>
  );
}
