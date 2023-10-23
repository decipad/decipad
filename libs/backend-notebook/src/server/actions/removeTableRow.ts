import { ActionHandler, ActionParams, ActionResult } from '.';
import { getTableById } from './utils/getTablebyId';
import { removeNodes } from '@udecode/plate';

type RemoveTableRowParams = ActionParams<'removeTableRow'>;
type RemoveTableRowResult = ActionResult<'removeTableRow'>;

export const removeTableRow: ActionHandler<
  RemoveTableRowParams,
  RemoveTableRowResult
> = (editor, { tableId, rowIndex }) => {
  const [, tablePath] = getTableById(editor, tableId);

  const removeRowIndex = [...tablePath, rowIndex + 2];
  removeNodes(editor, { at: removeRowIndex });
};
