import type { RemoteComputer } from '@decipad/remote-computer';
import type {
  ColIndex,
  ImportElementSource,
  TableCellType,
} from '@decipad/editor-types';
import { importFromUnknown } from './importFromUnknown';
import { decipad, gsheets, notion } from './providers';
import type { ImportResult } from './types';

export interface ImportParams {
  computer: RemoteComputer;
  url: URL;
  proxy?: URL;
  provider?: ImportElementSource;
}
export interface ImportOptions {
  identifyIslands?: boolean;
  useFirstRowAsHeader?: boolean;
  columnTypeCoercions?: Record<ColIndex, TableCellType>;
  doNotTryExpressionNumbersParse?: boolean;
  maxCellCount?: number;
  subId?: number | string;

  columnsToIgnore?: Set<string>;

  // Potentially tidy these up.
  useRawResult?: string;
  externalDataLinkId?: string;

  jsonPath?: string;
  delimiter?: string;
  provider?: ImportElementSource;
}

const internalTryImport = (
  params: ImportParams,
  options: ImportOptions = {}
): Promise<ImportResult[]> => {
  if (params.provider) {
    switch (params.provider) {
      case 'gsheets':
        return gsheets.import(params, options);
      case 'decipad':
        return decipad.import(params.url);
      case 'notion':
        return notion.import(params, options);
    }
  }
  return importFromUnknown(params.computer, params.proxy ?? params.url, {
    ...options,
    provider: params.provider,
  });
};

export const tryImport = async (
  params: ImportParams,
  options: ImportOptions = {}
): Promise<ImportResult[]> => {
  const { identifyIslands, ...restOptions } = options;
  let result = await internalTryImport(params, options);
  if (result.length === 1 && identifyIslands) {
    result = await internalTryImport(params, restOptions);
  }
  return result;
};
