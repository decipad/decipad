import { Result } from '@decipad/computer';
import { ColumnTypeCoercion, ImportElementSource } from '@decipad/editor-types';
import { importFromUnknown } from './importFromUnknown';
import { decipad, gsheets } from './providers';

export interface ImportOptions {
  useFirstRowAsHeader?: boolean;
  columnTypeCoercions?: Array<ColumnTypeCoercion>;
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
      case 'decipad':
        return decipad.import();
    }
  }
  return importFromUnknown(url, options);
};
