import * as Sentry from '@sentry/react';
import {
  ErrorInfo,
  FC,
  ReactNode,
  useCallback,
  useEffect,
  useState,
} from 'react';
import { ErrorBoundary as ReactErrorBoundary } from 'react-error-boundary';
import { ErrorPage } from './ErrorPage';

interface ErrorBoundaryProps {
  readonly children: ReactNode;
}

class SentryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SentryError';
  }

  setCustomMessage(message: string) {
    this.message = message;
  }
}

export const ErrorBoundary: FC<ErrorBoundaryProps> = ({ children }) => {
  const [errorCount, setErrorCount] = useState(0);
  const [previousErrorDate, setPreviousErrorDate] = useState<
    number | undefined
  >();
  const [shouldRetry, setShouldRetry] = useState(false);

  const fallbackRender = useCallback(
    ({
      resetErrorBoundary,
    }: {
      error: Error;
      resetErrorBoundary: () => void;
    }) => {
      if (shouldRetry) {
        resetErrorBoundary();
        return;
      }
      return (
        <ErrorPage Heading="h1" wellKnown="508" retry={resetErrorBoundary} />
      );
    },
    [shouldRetry]
  );

  const onError = useCallback(
    (error: Error, info: ErrorInfo) => {
      setPreviousErrorDate(Date.now());
      console.error(error);
      const sentryError = new SentryError(error.message);
      sentryError.setCustomMessage(
        `Page crash: ${error.message}: (${info.componentStack.substring(
          0,
          100
        )})`
      );

      try {
        Sentry.captureException(sentryError, {
          level: 'fatal',
          extra: {
            info,
          },
        });
      } catch (err) {
        console.error(sentryError);
      }
      if (previousErrorDate && Date.now() - previousErrorDate < 2000) {
        setTimeout(() => setErrorCount((c) => c + 1), 1000);
      }
    },
    [previousErrorDate]
  );

  useEffect(() => {
    setShouldRetry(errorCount < 2);
  }, [errorCount]);

  return (
    <ReactErrorBoundary
      onError={onError}
      fallbackRender={fallbackRender}
      resetKeys={[errorCount]}
    >
      {children}
    </ReactErrorBoundary>
  );
};
