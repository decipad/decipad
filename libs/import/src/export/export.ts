import { NotebookResults, materializeResult } from '@decipad/remote-computer';
import { ExportedResult } from '.';
import { Result } from 'libs/language/src/result';
import { formatUnit } from '@decipad/format';
import { ColumnResult } from './types';

async function getSingleResult(
  id: string,
  _result: Result
): Promise<ExportedResult | undefined> {
  const result = await materializeResult(_result);

  const { kind } = result.type;
  if (kind === 'string') {
    const { value } = result as Result<'string'>;
    return {
      id,
      varName: 'no-varname-for-now',
      result: {
        type: 'string',
        value,
      },
    };
  }

  if (kind === 'number') {
    const { value, type } = result as Result<'number'>;
    let adjustedValue = value;

    for (const unit of type.unit ?? []) {
      adjustedValue = adjustedValue.div(unit.multiplier);
    }

    return {
      id,
      varName: 'no-varname-for-now',
      result: {
        type: 'number',
        value: Number(adjustedValue.toString()),
        unit: type.unit ? formatUnit('eu-GB', type.unit, value, true) : null,
      },
    };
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
  const toExport: Array<Promise<ExportedResult | undefined>> = [];
  for (const [blockId, result] of Object.entries(results.blockResults)) {
    if (result.type === 'identified-error') continue;

    toExport.push(getSingleResult(blockId, result.result));
  }

  return (await Promise.all(toExport)).filter(
    (r): r is ExportedResult => r != null
  );
}
