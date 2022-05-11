import { ErrorPage } from '@decipad/ui';
import { ComponentProps, FC, ReactNode } from 'react';
import { useSession } from 'next-auth/client';
import { ErrorBoundary as ReactErrorBoundary } from 'react-error-boundary';

interface ErrorBoundaryProps {
  readonly Heading: ComponentProps<typeof ErrorPage>['Heading'];
  readonly children: ReactNode;
}

export const ErrorBoundary: FC<ErrorBoundaryProps> = ({
  children,
  Heading,
}) => {
  const [session] = useSession();
  return (
    <ReactErrorBoundary
      fallback={<ErrorPage Heading={Heading} authenticated={!!session} />}
    >
      {children}
    </ReactErrorBoundary>
  );
};
