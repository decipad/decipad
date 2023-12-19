import { NotebookResults } from '@decipad/remote-computer';
import { ExportedResult } from '.';
import { Result } from 'libs/language/src/result';
import { simpleFormatUnit } from '@decipad/format';

export function exportProgram(results: NotebookResults): Array<ExportedResult> {
  const toExport: Array<ExportedResult> = [];
  for (const [blockId, result] of Object.entries(results.blockResults)) {
    if (result.type === 'identified-error') continue;

    const { kind } = result.result.type;
    if (kind === 'string') {
      const { value } = result.result as Result<'string'>;
      toExport.push({
        id: blockId,
        varName: 'no-varname-for-now',
        result: {
          type: 'string',
          value,
        },
      });
    } else if (kind === 'number') {
      const { value, type } = result.result as Result<'number'>;
      toExport.push({
        id: blockId,
        varName: 'no-varname-for-now',
        result: {
          type: 'number',
          value: Number(value.toString()),
          unit: type.unit ? simpleFormatUnit(type.unit) : null,
        },
      });
    }
  }

  return toExport;
}
