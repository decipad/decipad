import { ComponentProps, FC, ReactNode, useCallback } from 'react';
import { ErrorBoundary as ReactErrorBoundary } from 'react-error-boundary';
import * as Sentry from '@sentry/react';
import { ErrorPage } from './ErrorPage';
import { useAnalytics } from './providers/AnalyticsProvider';

interface ErrorBoundaryProps {
  readonly Heading: ComponentProps<typeof ErrorPage>['Heading'];
  readonly children: ReactNode;
}

export const ErrorBoundary: FC<ErrorBoundaryProps> = ({
  children,
  Heading,
}) => {
  const analytics = useAnalytics();
  const onError = useCallback(
    (error: Error) => {
      Sentry.captureException(error);
      analytics?.track('error', error);
    },
    [analytics]
  );
  return (
    <ReactErrorBoundary
      onError={onError}
      fallback={<ErrorPage Heading={Heading} />}
    >
      {children}
    </ReactErrorBoundary>
  );
};
