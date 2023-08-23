import { Result } from '@decipad/computer';
import { TableCellType } from '@decipad/editor-types';
import { importFromUnknownJson, tableFlip } from '@decipad/import';
import { columnTypeCoercionsToRec } from './columnTypeCoersionsToRec';

export function maybeResultFromWorker(
  msg: string,
  columnTypeCoercions: Array<TableCellType | undefined>
): Result.Result | undefined {
  try {
    let parsedMsg: unknown = JSON.parse(msg);
    if (parsedMsg == null) {
      return undefined;
    }

    if (
      typeof parsedMsg === 'object' &&
      Array.isArray(parsedMsg) &&
      parsedMsg.length > 0 &&
      typeof parsedMsg[0] === 'object'
    ) {
      parsedMsg = tableFlip(parsedMsg);
    }

    return importFromUnknownJson(parsedMsg, {
      columnTypeCoercions: columnTypeCoercionsToRec(columnTypeCoercions),
    });
  } catch (e) {
    return undefined;
  }
}
