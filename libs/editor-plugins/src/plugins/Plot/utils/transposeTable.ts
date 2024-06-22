import type { Result } from '@decipad/language-interfaces';

const MAX_ROWS = 20;

export interface FlipTableResult {
  readonly data?: Result.Result;
  readonly source?: Result.Result;
  readonly ok: boolean;
  readonly reason?: string;
}

export const transposeTable = (
  data: Result.Result,
  source: Result.Result
): FlipTableResult => {
  if (!data) {
    return { ok: false, reason: `Invalid table` };
  }

  const { value } = data;
  const { type } = source;

  if (!type || !value) {
    return {
      ok: false,
      reason: `Invalid table type(s) or value(s)`,
    };
  }

  if (type.kind !== 'table') {
    return {
      ok: false,
      reason: `Cannot flip ${type.kind}, only tables.`,
    };
  }

  const { columnNames, columnTypes } = type;
  const tableValue = value as Result.ResultMaterializedTable;
  const nrRows = tableValue.length;

  if (nrRows > MAX_ROWS) {
    return {
      ok: false,
      reason: `We do not support flipping more than ${MAX_ROWS}, but this table has ${nrRows}.`,
    };
  }

  if (!columnTypes.slice(1).every((ct) => ct.kind === 'number')) {
    return {
      ok: false,
      reason: `You can only flip tables when all columns are numbers, as otherwise we cannot plot it`,
    };
  }

  if (columnTypes.length !== columnNames.length) {
    return {
      ok: false,
      reason: `We have ${columnNames.length} but we don't know the types for all of them, so we cannot plot`,
    };
  }

  const firstRowHeader = columnNames[0];
  const transposedData = columnNames.slice(1).map((colName) => {
    const row = { Key: colName };
    tableValue.forEach((player) => {
      row[player[firstRowHeader]] = player[colName];
    });
    return row;
  }) as Result.Result;

  const newColumnNames = [
    'Key',
    ...tableValue.map((player) => player[firstRowHeader]),
  ];

  const newColumnTypes = [
    { kind: 'string' },
    ...new Array(newColumnNames.length - 1).fill({
      kind: 'number',
      unit: null,
    }),
  ];

  return {
    source: {
      ...type,
      columnNames: newColumnNames,
      columnTypes: newColumnTypes,
    } as Result.Result,
    data: transposedData,
    ok: true,
  };
};
