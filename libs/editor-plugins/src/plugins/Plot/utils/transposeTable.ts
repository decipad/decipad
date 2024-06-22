import type { Result } from '@decipad/language-interfaces';

const MAX_ROWS = 20;

export interface FlipTableResult {
  readonly data?: Result.Result;
  readonly source?: Result.Result;
  readonly ok: boolean;
  readonly reason?: string;
}

export const transposeTable = (data, source) => {
  if (!data) {
    return { ok: false, reason: 'Invalid table' };
  }

  const { value } = data;
  const { type } = source;

  if (!type || !value) {
    return { ok: false, reason: 'Invalid table type(s) or value(s)' };
  }

  if (type.kind !== 'table') {
    return { ok: false, reason: `Cannot flip ${type.kind}, only tables.` };
  }

  const { columnNames, columnTypes } = type;
  const tableValue = value;
  const nrRows = tableValue.length;

  if (nrRows > MAX_ROWS) {
    return {
      ok: false,
      reason: `We do not support flipping more than ${MAX_ROWS}, but this table has ${nrRows}.`,
    };
  }

  const validColumnIndices = columnNames
    .map((name, index) => ({ name, index }))
    .filter(({ name }) =>
      Object.prototype.hasOwnProperty.call(tableValue[0], name)
    )
    .map(({ index }) => index);

  if (validColumnIndices.length > columnTypes.length) {
    return {
      ok: false,
      reason: `We have ${validColumnIndices.length} columns but we don't know the types for all of them, so we cannot plot`,
    };
  }

  if (
    !validColumnIndices
      .slice(1)
      .every((index) => columnTypes[index]?.kind === 'number')
  ) {
    return {
      ok: false,
      reason:
        'You can only flip tables when all selected columns are numbers, as otherwise we cannot plot it',
    };
  }

  const firstRowHeader = columnNames[validColumnIndices[0]];
  if (!tableValue[0][firstRowHeader]) {
    return {
      ok: false,
      reason: `First column header '${firstRowHeader}' does not exist in table values`,
    };
  }

  const uniqueItems = Array.from(
    new Set(tableValue.map((val) => val[firstRowHeader]))
  );

  const transposedData = validColumnIndices.slice(1).map((index) => {
    const colName = columnNames[index];
    const row = { Key: colName };
    uniqueItems.forEach((item) => {
      const itemValues = tableValue.filter(
        (val) => val[firstRowHeader] === item
      );
      row[item] = itemValues.reduce((sum, val) => sum + val[colName], 0);
    });
    return row;
  });

  const newColumnNames = ['Key', ...uniqueItems];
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
    },
    data: transposedData,
    ok: true,
  };
};
