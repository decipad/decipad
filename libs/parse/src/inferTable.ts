import type { Result, SerializedType } from '@decipad/computer';
import Fraction from '@decipad/fraction';
import { getDefined } from '@decipad/utils';
import { columnNameFromIndex } from './columnNameFromIndex';
import { inferColumn } from './inferColumn';
import { parseDate } from './parseDate';
import { Sheet, SpreadsheetColumn, InferTableOptions } from './types';

interface WithColumnNamesResult {
  columnNames: string[];
  columnValues: Sheet['values'];
}

function tableLength(columns: SpreadsheetColumn[]): number {
  return Math.max(...columns.map((col) => col.length));
}

const withColumnNames = (
  data: Sheet,
  options: InferTableOptions
): WithColumnNamesResult => {
  if (options.useFirstRowAsHeader) {
    return {
      columnNames: data.values.map((column) => column[0].toString()),
      columnValues: data.values.map((column) => column.slice(1)),
    };
  }
  return {
    columnNames: data.values.map((_, i) => columnNameFromIndex(i)),
    columnValues: data.values,
  };
};

function toValue(
  columnTypes: SerializedType[],
  columnValues: SpreadsheetColumn[]
): Result.OneResult[][] {
  return columnValues.map((col, colIndex) => {
    const type = columnTypes[colIndex];
    return col.map((elem) => {
      switch (type?.kind) {
        case 'number':
          return new Fraction(elem as number);
        case 'date':
          return BigInt(getDefined(parseDate(elem as string)).date.getTime());
        case 'string':
          return (elem as string) ?? '';
        default:
          return elem.toString();
      }
    });
  });
}

export function inferTable(
  data: Sheet,
  options: InferTableOptions
): Result.Result<'table'> {
  const { columnNames, columnValues } = withColumnNames(data, options);
  const columnTypes = columnValues.map(
    (col, colIndex): SerializedType =>
      (options.columnTypeCoercions?.[colIndex] as SerializedType) ??
      inferColumn(col)
  );
  return {
    type: {
      kind: 'table',
      tableLength: tableLength(columnValues),
      columnTypes,
      columnNames,
      indexName: columnNames[0],
    },
    value: toValue(columnTypes, columnValues),
  };
}
