import { Result } from '@decipad/computer';
import { ImportElementSource } from '@decipad/editor-types';
import { importFromUnknown } from './importFromUnknown';
import { gsheets } from './providers';

const importFromProvider = (
  provider: ImportElementSource,
  source: URL | Response
): Promise<Result.Result> => {
  switch (provider) {
    case 'gsheets':
      return gsheets.import(source);
  }
};

export const tryImport = (
  source: URL | Response,
  provider?: ImportElementSource
): Promise<Result.Result> => {
  if (provider) {
    return importFromProvider(provider, source);
  }
  return importFromUnknown(source);
};
