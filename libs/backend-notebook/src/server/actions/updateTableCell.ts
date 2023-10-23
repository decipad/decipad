import { ActionHandler, ActionParams, ActionResult } from '.';
import { getTableById } from './utils/getTablebyId';
import { getNodeString, insertText } from '@udecode/plate';
import { notAcceptable } from '@hapi/boom';

type UpdateTableCellParams = ActionParams<'updateTableCell'>;
type UpdateTableCellResult = ActionResult<'updateTableCell'>;

export const updateTableCell: ActionHandler<
  UpdateTableCellParams,
  UpdateTableCellResult
> = (editor, { tableId, columnName, rowIndex, newCellContent }) => {
  const [table, tablePath] = getTableById(editor, tableId);
  const headerRow = table.children[1];
  const headerIndex = headerRow.children.findIndex(
    (th) => getNodeString(th) === columnName
  );
  if (headerIndex < 0) {
    throw notAcceptable(
      `That table does not have a column named "${columnName}"`
    );
  }

  const updateCellIndex = [...tablePath, rowIndex + 2, headerIndex];
  insertText(editor, newCellContent, { at: updateCellIndex });
};
