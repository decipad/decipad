import { Result, SerializedType, OneResult } from '@decipad/language';
import { PlotResultProps } from '@decipad/ui';
import Fraction from '@decipad/fraction';

interface DisplayProps {
  sourceVarName: string;
  xColumnName: string;
  yColumnName: string;
}

function encodingTypeForColumnType(
  type: SerializedType
): 'quantitative' | 'temporal' | 'ordinal' | 'nominal' {
  switch (type.kind) {
    case 'date':
      return 'temporal';
    case 'string':
      return 'nominal';
    default:
      return 'quantitative';
  }
}

export function specFromType(
  type: undefined | SerializedType,
  displayProps: DisplayProps
): undefined | PlotResultProps['spec'] {
  if (
    !type ||
    type.kind !== 'table' ||
    !displayProps.xColumnName ||
    !displayProps.yColumnName
  ) {
    return;
  }
  const columnNames = [displayProps.xColumnName, displayProps.yColumnName];

  const columnIndexes = columnNames.map((name) =>
    type.columnNames.indexOf(name)
  );
  if (columnIndexes.some((index) => index < 0)) {
    return;
  }
  const [x, y] = columnIndexes.map((index) => type.columnTypes[index]);

  return {
    $schema: 'https://vega.github.io/schema/vega-lite/v5.json',
    mark: { type: 'point', tooltip: true },
    data: { name: 'table' },
    width: 767,
    encoding: {
      x: {
        field: displayProps.xColumnName,
        type: encodingTypeForColumnType(x),
      },
      y: {
        field: displayProps.yColumnName,
        type: encodingTypeForColumnType(y),
      },
      size: {
        field: displayProps.yColumnName,
        type: encodingTypeForColumnType(y),
      },
    },
  };
}

type AllowedPlotValue = string | boolean | number | Date;

function toPlotColumn(
  type: SerializedType,
  column: Array<OneResult>
): Array<AllowedPlotValue> {
  if (!column || !column.length) {
    return column as Array<AllowedPlotValue>;
  }
  if (type.kind === 'number') {
    return (column as Array<Fraction>).map((f) => f.valueOf());
  }
  if (type.kind === 'date') {
    return (column as Array<bigint>).map((d) => new Date(Number(d)));
  }
  return column as Array<AllowedPlotValue>;
}

function makeWide(
  table: Record<string, Array<AllowedPlotValue>>
): Array<Record<string, AllowedPlotValue>> {
  const rows: Array<Array<[string, AllowedPlotValue]>> = [];
  let first = true;
  for (const [key, values] of Object.entries(table)) {
    if (!values) {
      continue;
    }
    // eslint-disable-next-line no-loop-func
    values.forEach((value, index) => {
      if (first) {
        rows.push([[key, value]]);
      } else {
        const row = rows[index];
        row.push([key, value]);
      }
    });
    first = false;
  }
  return rows.map((row) => Object.fromEntries(row));
}

export function resultToPlotResultData(
  result: undefined | Result<'table'>,
  displayProps: DisplayProps
): undefined | PlotResultProps['data'] {
  if (!result || result.type.kind !== 'table') {
    return;
  }
  const relevantColumnNames = [
    displayProps.xColumnName,
    displayProps.yColumnName,
  ];
  const columns: Array<[SerializedType, OneResult[]]> = relevantColumnNames.map(
    (columnName): [SerializedType, OneResult[]] => {
      const index = result.type.columnNames.indexOf(columnName);
      return [result.type.columnTypes[index], result.value[index]];
    }
  );
  const returnValue: Record<string, Array<AllowedPlotValue>> = {};
  relevantColumnNames.forEach((columnName, index) => {
    const [type, values] = columns[index];

    returnValue[columnName] = toPlotColumn(type, values);
  });
  return { table: makeWide(returnValue) };
}
