import { Computer, Result } from '@decipad/computer';
import { inferTable } from '@decipad/parse';
import { pivot } from './utils/pivot';
import { Sheet, SpreadsheetValue } from './types';
import type { ImportOptions } from './import';
import { trimSheet } from './utils/trimSheet';

const toColumnOriented = (rowOrientedData: SpreadsheetValue[][]): Sheet => {
  return {
    values: pivot(rowOrientedData),
  };
};

export const importFromNotion = (
  computer: Computer,
  source: string,
  options: ImportOptions
): Promise<Result.Result<'table'>> => {
  return new Promise((resolve, reject) => {
    console.log(source);
    const data: string[][] = [];

    const json = JSON.parse(source);

    // TODO: Account for Notion types
    // Create a Notion type

    // Iterate through first row of json to get column names
    const columnNames: string[] = [];
    for (const column of json[0]) {
      columnNames.push(column.column_name);
    }
    data.push(columnNames);

    // Iterate through rows and columns of json
    for (const row of json) {
      const rowArray: string[] = [];
      for (const column of row) {
        rowArray.push(column.value[1]);
      }
      data.push(rowArray);
    }

    (async () => {
      try {
        const sheet = trimSheet(toColumnOriented(data));
        resolve(
          inferTable(computer, sheet, {
            ...options,
            doNotTryExpressionNumbersParse: true,
          })
        );
      } catch (err) {
        reject(err);
      }
    })();
    console.log(data);
  });
};
