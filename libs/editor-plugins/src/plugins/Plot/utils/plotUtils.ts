import {
  markTypesThatCanFlip,
  type BasePlotProps,
} from '@decipad/editor-types';
import { formatResult } from '@decipad/format';
import type DeciNumber from '@decipad/number';
import type { Result, SerializedType } from '@decipad/remote-computer';
import {
  Unit,
  materializeResult,
  safeNumberForPrecision,
} from '@decipad/remote-computer';
import { PlotData } from './plotUtils.interface';
import { transposeTable } from './transposeTable';

function relevantColumnNames(displayProps: BasePlotProps): string[] {
  return [
    displayProps.xColumnName ?? '',
    ...(displayProps.yColumnNames ?? []),
    displayProps.sizeColumnName ?? '',
    displayProps.labelColumnName ?? '',
  ].filter(Boolean);
}

function toPlotColumn(
  type: SerializedType,
  column: Array<Result.OneResult>
): Array<number | string> | null {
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
  if (type.kind === 'boolean') {
    return (column as Array<boolean>).map((d) => (d ? 'True' : 'False'));
  }
  if (type.kind === 'string') {
    return column as Array<string>;
  }
  return null;
}

function makeWide(
  table: Record<string, Array<number | string>>
): Array<Record<string, number | string>> {
  const rows: Array<Array<[string, number | string]>> = [];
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
): Promise<
  | undefined
  | {
      data: PlotData;
      columnNames: string[];
      columnTypes: SerializedType[];
      ok: boolean;
      reason?: string;
    }
> {
  if (!_result || _result.type.kind !== 'table') {
    return;
  }
  const type = _result?.type;
  if (!type || type.kind !== 'table') {
    return;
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
  const returnValue: Record<string, Array<number | string>> = {};
  columnNames.forEach((columnName, index) => {
    const [columnType, values] = columnsTypesAndResults[index];
    const plotValueThatIsAcceptable = toPlotColumn(columnType, values);
    if (plotValueThatIsAcceptable) {
      returnValue[columnName] = plotValueThatIsAcceptable;
    }
  });

  const wideTable = makeWide(returnValue);

  if (
    markTypesThatCanFlip.includes(displayProps.markType) &&
    displayProps.flipTable
  ) {
    const flipResult = transposeTable(wideTable);
    if (flipResult.ok) {
      return {
        data: { table: flipResult.data },
        columnNames: flipResult.columnNames,
        columnTypes: flipResult.columnTypes,
        ok: true,
      };
    }
    return {
      data: { table: [] },
      columnNames: [],
      columnTypes: [],
      ok: false,
      reason: flipResult.reason,
    };
  }

  return {
    data: { table: wideTable },
    columnNames: columnNames,
    columnTypes: type.columnTypes.filter((_, i) =>
      columnNames.includes(type.columnNames[i])
    ),
    ok: true,
  };
}
