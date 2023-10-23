import type { ActionHandler } from '.';
import { ActionParams, ActionResult } from '.';
import { removeNodes } from '@udecode/plate';
import { getTableById } from './utils/getTablebyId';
import { getTableColumnIndexByName } from './utils/getTableColumnIndexByName';

type RemoveTableColumnParams = ActionParams<'removeTableColumn'>;
type RemoveTableColumnResult = ActionResult<'removeTableColumn'>;

export const removeTableColumn: ActionHandler<
  RemoveTableColumnParams,
  RemoveTableColumnResult
> = (editor, { tableId, columnName }) => {
  const [table, tablePath] = getTableById(editor, tableId);
  const headerIndex = getTableColumnIndexByName(table, columnName);
  const removeHeaderPath = [...tablePath, 1, headerIndex];
  removeNodes(editor, { at: removeHeaderPath });
};
