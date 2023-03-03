// eslint-disable-next-line import/no-extraneous-dependencies
import pRetry from 'p-retry';

type RetryFn<TError> = (error: TError) => boolean;

export const retry = <TReturn, TError>(
  fn: () => Promise<TReturn>,
  shouldRetry: RetryFn<TError>
): Promise<TReturn> => {
  const controller = new AbortController();
  return pRetry(fn, {
    signal: controller.signal,
    randomize: true,
    onFailedAttempt(error) {
      if (shouldRetry != null && !shouldRetry(error as TError)) {
        controller.abort('Aborted by user');
      }
    },
  });
};
