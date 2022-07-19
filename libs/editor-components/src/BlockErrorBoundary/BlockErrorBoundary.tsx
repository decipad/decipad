import { FC, ReactNode, useMemo } from 'react';
import { ErrorBoundary } from '@sentry/react';
import { organisms } from '@decipad/ui';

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
  console.log(message);
  return <organisms.ErrorBlock>{}</organisms.ErrorBlock>;
};

export function BlockErrorBoundary({
  children,
}: {
  children: ReactNode;
}): ReturnType<FC> {
  return (
    <ErrorBoundary
      fallback={(props) => <Fallback {...props} />}
      showDialog={false}
    >
      {children}
    </ErrorBoundary>
  );
}
