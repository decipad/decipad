import type { BasePlotProps } from '@decipad/editor-types';
import { formatResult } from '@decipad/format';
import type DeciNumber from '@decipad/number';
import type { Result, SerializedType } from '@decipad/remote-computer';
import {
  Unit,
  materializeResult,
  safeNumberForPrecision,
} from '@decipad/remote-computer';
import type {
  AllowedPlotValue,
  FieldType,
  PlotData,
  PlotSpec,
  Row,
} from './plotUtils.interface';

function relevantColumnNames(displayProps: BasePlotProps): string[] {
  return [
    displayProps.xColumnName ?? '',
    displayProps.sizeColumnName ?? '',
    displayProps.orientation ?? '',
    displayProps.startFromZero ? 'startFromZero' : '',
    displayProps.groupByX ? 'groupByX' : '',
    displayProps.grid ? 'grid' : '',
    displayProps.showDataLabel ? 'showDataLabel' : '',
    displayProps.barVariant ?? '',
    displayProps.labelColumnName ?? '',
    displayProps.lineVariant ?? '',
    displayProps.arcVariant ?? '',
    displayProps.xAxisLabel ?? '',
    displayProps.yAxisLabel ?? '',
    ...(displayProps.yColumnNames ?? []),
    ...(displayProps.yColumnChartTypes ?? []),
  ].filter(Boolean);
}

function toPlotColumn(
  type: SerializedType,
  column: Array<Result.OneResult>
): Array<AllowedPlotValue> {
  if (!column || !column.length) {
    return column as Array<AllowedPlotValue>;
  }
  if (type.kind === 'number') {
    return (column as Array<DeciNumber>).map((f) => {
      const [rounded] = safeNumberForPrecision(
        Unit.convertToMultiplierUnit(f, type.unit)
      );
      return rounded;
    });
  }
  if (type.kind === 'date') {
    return (column as Array<bigint>).map((d) => formatResult('en-US', d, type));
  }
  return column as Array<AllowedPlotValue>;
}

function makeWide(
  table: Record<string, Array<AllowedPlotValue>>
): Array<Record<string, AllowedPlotValue>> {
  const rows: Array<Array<[string, AllowedPlotValue]>> = [];
  let first = true;
  for (const [key, values] of Object.entries(table)) {
    if (!key || !values) {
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

export async function resultToPlotResultData(
  _result: undefined | Result.Result,
  displayProps: BasePlotProps
): Promise<undefined | PlotData> {
  if (!_result || _result.type.kind !== 'table') {
    return;
  }
  const type = _result?.type;
  if (!type || type.kind !== 'table') {
    return undefined;
  }
  const result = await materializeResult(_result);
  const value = result?.value;
  if (!value) {
    return;
  }
  const tableValue = value as Result.ResultMaterializedTable;
  const columnNames = relevantColumnNames(displayProps);

  const columnsTypesAndResults: Array<[SerializedType, Result.OneResult[]]> =
    columnNames.map((columnName): [SerializedType, Result.OneResult[]] => {
      const index = type.columnNames.indexOf(columnName);
      return [type.columnTypes[index], tableValue[index]];
    });
  const returnValue: Record<string, Array<AllowedPlotValue>> = {};
  columnNames.forEach((columnName, index) => {
    const [columnType, values] = columnsTypesAndResults[index];
    returnValue[columnName] = toPlotColumn(columnType, values);
  });

  return { table: makeWide(returnValue) };
}

function findWideDataDomain(
  key: FieldType | undefined,
  data: Row[]
): [number, number] | void {
  let min = Infinity;
  let max = -Infinity;

  if (typeof key === 'string') {
    for (const row of data) {
      const value = row[key];
      if (value) {
        if (typeof value === 'number') {
          if (value < min) {
            min = value;
          }
          if (value > max) {
            max = value;
          }
        }
      }
    }
  }

  if (Number.isFinite(min) && Number.isFinite(max)) {
    const range = max - min;
    return [Math.min(min, 0), Math.ceil(max + range / 10)];
  }
}

export function enhanceSpecFromWideData(
  spec: PlotSpec,
  data: PlotData
): PlotSpec {
  if (spec.mark.type !== 'arc') {
    for (const encValue of Object.values(spec?.encoding)) {
      if (encValue) {
        const { field, type } = encValue;
        if (type === 'quantitative') {
          const domain = findWideDataDomain(field, data.table);
          if (domain) {
            if (!encValue.scale) {
              encValue.scale = {};
            }
            encValue.scale.domain = domain;
          }
        }
      }
    }
  }

  return spec;
}
