import type { Result } from '@decipad/remote-computer';
import type { TableCellType } from '@decipad/editor-types';
import type { ImportOptions } from '../import';
import { columnTypeCoercionsToRec } from './columnTypeCoersionsToRec';
import { tableFlip } from './tableFlip';
import { importFromUnknownJson } from '../importFromUnknownJson';

export const importFromJSONAndCoercions = async (
  msg: string,
  columnTypeCoercions: Array<TableCellType | undefined>,
  importOptions: ImportOptions = {}
): Promise<Result.Result | undefined> => {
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

    if (typeof parsedMsg !== 'object') {
      return importFromUnknownJson(parsedMsg, {}, columnTypeCoercions[0]);
    }

    return importFromUnknownJson(parsedMsg, {
      ...importOptions,
      columnTypeCoercions: columnTypeCoercionsToRec(columnTypeCoercions),
    });
  } catch (e) {
    return undefined;
  }
};
