import { Result } from '@decipad/computer';
import { ImportElementSource } from '@decipad/editor-types';
import { importFromUnknown } from './importFromUnknown';
import { gsheets } from './providers';

export interface ImportOptions {
  useFirstRowAsHeader?: boolean;
}

export const tryImport = (
  url: URL,
  provider?: ImportElementSource,
  options: ImportOptions = {}
): Promise<Result.Result> => {
  if (provider) {
    switch (provider) {
      case 'gsheets':
        return gsheets.import(url, options);
    }
  }
  return importFromUnknown(url, options);
};
