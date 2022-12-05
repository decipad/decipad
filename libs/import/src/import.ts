import { Computer } from '@decipad/computer';
import {
  ColIndex,
  ImportElementSource,
  TableCellType,
} from '@decipad/editor-types';
import { importFromUnknown } from './importFromUnknown';
import { providers } from './providers';
import { ImportResult } from './types';

export interface ImportOptions {
  identifyIslands?: boolean;
  useFirstRowAsHeader?: boolean;
  columnTypeCoercions?: Record<ColIndex, TableCellType>;
  doNotTryExpressionNumbersParse?: boolean;
  maxCellCount?: number;
}

const internalTryImport = async (
  computer: Computer,
  url: URL,
  providerName?: ImportElementSource,
  options: ImportOptions = {}
): Promise<ImportResult[]> => {
  if (providerName) {
    const provider = providers[providerName as keyof typeof providers];
    if (provider) {
      return provider.import(computer, url, options);
    }
  }
  return importFromUnknown(computer, url, options);
};

export const tryImport = async (
  computer: Computer,
  url: URL,
  provider?: ImportElementSource,
  options: ImportOptions = {}
): Promise<ImportResult[]> => {
  const { identifyIslands, ...restOptions } = options;
  let result = await internalTryImport(computer, url, provider, options);
  if (result.length === 1 && identifyIslands) {
    result = await internalTryImport(computer, url, provider, restOptions);
  }
  return result;
};
