import { FC, ReactNode } from 'react';
import { ErrorBoundary } from '@sentry/react';
import { organisms } from '@decipad/ui';

interface FallbackProps {
  error: Error;
  componentStack: string | null;
}

const Fallback: FC<FallbackProps> = ({ error }: FallbackProps) => {
  return <organisms.ErrorBlock errorRef={error.message} />;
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
