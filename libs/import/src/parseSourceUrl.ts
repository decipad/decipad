import { ImportElementSource } from '@decipad/editor-types';
import { SourceUrlParseResponse } from './types';
import { providers } from './providers';

export const parseSourceUrl = (
  source: ImportElementSource,
  url: string
): SourceUrlParseResponse => {
  const provider = providers[source];
  if (provider?.parseSourceUrl) {
    return provider.parseSourceUrl(url);
  }
  return {
    isRange: false,
    userUrl: url,
  };
};
