import { Result } from '@decipad/computer';
import { ImportElementSource } from '@decipad/editor-types';
import { importFromUnknown } from './importFromUnknown';
import { gsheets } from './providers';

export const tryImport = (
  url: URL,
  provider?: ImportElementSource
): Promise<Result.Result> => {
  if (provider) {
    switch (provider) {
      case 'gsheets':
        return gsheets.import(url);
    }
  } else {
    return importFromUnknown(url);
  }
};
