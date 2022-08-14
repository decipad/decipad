import { Result } from '@decipad/computer';
import { ImportElementSource } from '@decipad/editor-types';
import { useLiveConnectionResponse } from './useLiveConnectionResponse';

export interface LiveConnectionResult {
  error?: Error;
  result?: Result.Result;
}

export interface LiveConnectionProps {
  url: string;
  options?: RequestInit;
  source?: ImportElementSource;
}

export const useLiveConnection = ({
  url,
  options,
  source,
}: LiveConnectionProps): LiveConnectionResult => {
  const { error, result } = useLiveConnectionResponse({
    url,
    options,
    source,
  });
  return { error, result };
};
