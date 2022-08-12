import { Result } from '@decipad/computer';

export interface LiveConnectionResult {
  error?: Error;
  result?: Result.Result;
}

export const useLiveConnectionBody = (url: string): LiveConnectionResult => {
  const { error, result: body } = useLiveConnectionBody(url);

  return { error, result };
};
