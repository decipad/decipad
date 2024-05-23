import type { RemoteComputer, Result } from '@decipad/remote-computer';
import { inferTable } from '@decipad/parse';
import { pivot } from './utils/pivot';
import type { Sheet, SpreadsheetValue } from './types';
import type { ImportOptions } from './import';
import { trimSheet } from './utils/trimSheet';
import papaparse from 'papaparse';

const toColumnOriented = (rowOrientedData: SpreadsheetValue[][]): Sheet => {
  return {
    values: pivot(rowOrientedData),
  };
};

export const importFromCsv = (
  computer: RemoteComputer,
  source: string,
  options: ImportOptions
): Promise<Result.Result<'table'>> => {
  return new Promise((resolve, reject) => {
    const results = papaparse.parse(source);

    try {
      const sheet = trimSheet(
        toColumnOriented(results.data as SpreadsheetValue[][])
      );
      resolve(
        inferTable(computer, sheet, {
          ...options,
          doNotTryExpressionNumbersParse: true,
        })
      );
    } catch (err) {
      reject(err);
    }
  });
};
