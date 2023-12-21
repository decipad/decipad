import { NotebookResults } from '@decipad/remote-computer';
import { ExportedResult } from '.';
import { Result } from 'libs/language/src/result';
import { formatUnit } from '@decipad/format';
import { ColumnResult, FormattedResult } from './types';

async function getSingleResult(
  _value: Result['value'],
  _type: Result['type']
): Promise<FormattedResult | undefined> {
  const { kind } = _type;
  const result: Result = { value: _value, type: _type };

  if (kind === 'string') {
    const { value } = result as Result<'string'>;
    return {
      type: 'string',
      value,
    };
  }

  if (kind === 'number') {
    const { value, type } = result as Result<'number'>;
    let adjustedValue = value;

    for (const unit of type.unit ?? []) {
      adjustedValue = adjustedValue.div(unit.multiplier);
    }

    return {
      type: 'number',
      value: Number(adjustedValue.toString()),
      unit: type.unit ? formatUnit('eu-GB', type.unit, value, true) : null,
    };
  }

  if (kind === 'table') {
    const { value: columns, type } = result as Result<'materialized-table'>;

    const colValues: Array<ColumnResult> = [];
    for (const col of columns) {
      const colCells: Array<Result> = [];
      for (const cell of col) {
      }
    }
  }

  // if (kind === 'table') {
  //   const { value: columns, type } = result as Result<'materialized-table'>;
  //
  //   const colValues: Array<ColumnResult> = [];
  //   // TODO: make a function to get only the result, and then wrap it.
  //
  //   return {
  //     id,
  //     varName: 'no-varname-for-now',
  //     result: {
  //       type: 'table',
  //       value: await Promise.all(columns.map(
  //         async (c, colIndex): Promise<ExportedResult> => ({
  //           id,
  //           varName: 'no-varname-for-now',
  //           result: {
  //             type: 'column',
  //             value: (await Promise.all(
  //               c.map((v) =>
  //                 getSingleResult(id, {
  //                   type: type.columnTypes[colIndex],
  //                   value: v,
  //                 })
  //               )
  //             )).filter((t): t is ExportedResult => t != null),
  //           },
  //         })
  //       ),
  //     },
  //   };
  // }

  return undefined;
}

export async function exportProgram(
  results: NotebookResults
): Promise<Array<ExportedResult>> {
  const toExport: Array<ExportedResult> = [];
  for (const [blockId, result] of Object.entries(results.blockResults)) {
    if (result.type === 'identified-error') continue;

    // TODO: Promise.all
    // eslint-disable-next-line no-await-in-loop
    const res = await getSingleResult(result.result.value, result.result.type);

    if (!res) continue;

    toExport.push({
      id: blockId,
      varName: 'no-varname-for-now',
      result: res,
    });
  }

  return (await Promise.all(toExport)).filter(
    (r): r is ExportedResult => r != null
  );
}
