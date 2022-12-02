import { Computer } from '@decipad/computer';
import { Result, SerializedType } from '@decipad/language';
import { inferColumn } from '@decipad/parse';
import { OneResult } from 'libs/language/src/result';
import { SpreadsheetColumn } from '../../types';
import { FieldValue } from './types';

export const inferAirTable = async (
  computer: Computer,
  columnNames: string[],
  columns: FieldValue[][]
): Promise<Result.Result> => {
  const columnTypes = await Promise.all(
    columns.map(
      (column) =>
        inferColumn(computer, column as SpreadsheetColumn, {
          doNotTryExpressionNumbersParse: true,
        }) as Promise<SerializedType>
    )
  );

  return {
    type: {
      kind: 'table',
      columnNames,
      columnTypes,
      indexName: columnNames[0],
    },
    value: columns as OneResult[][],
  };
};
