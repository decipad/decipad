import { ErrorMessageType, ResultMessageType, SafeJs } from '@decipad/safejs';

export const asyncSafeJs = (code: string) => {
  const promise = new Promise<ResultMessageType | ErrorMessageType>(
    (resolve) => {
      const worker = new SafeJs(resolve, resolve, {
        extraWhitelist: ['atob', 'Buffer'],
      });

      worker.execute(code);
    }
  );

  return promise;
};
