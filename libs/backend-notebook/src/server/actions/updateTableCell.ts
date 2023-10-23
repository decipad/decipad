import { ActionHandler, ActionParams, ActionResult } from '.';
import { getTableById } from './utils/getTablebyId';
import { insertText } from '@udecode/plate';
import { getTableColumnIndexByName } from './utils/getTableColumnIndexByName';

type UpdateTableCellParams = ActionParams<'updateTableCell'>;
type UpdateTableCellResult = ActionResult<'updateTableCell'>;

export const updateTableCell: ActionHandler<
  UpdateTableCellParams,
  UpdateTableCellResult
> = (editor, { tableId, columnName, rowIndex, newCellContent }) => {
  const [table, tablePath] = getTableById(editor, tableId);
  const headerIndex = getTableColumnIndexByName(table, columnName);
  const updateCellIndex = [...tablePath, rowIndex + 2, headerIndex];
  insertText(editor, newCellContent, { at: updateCellIndex });
};
