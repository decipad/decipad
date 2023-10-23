import type { ActionHandler } from '.';
import { ActionParams, ActionResult } from '.';
import { getNodeString, removeNodes } from '@udecode/plate';
import { notAcceptable } from '@hapi/boom';
import { getTableById } from './utils/getTablebyId';

type RemoveTableColumnParams = ActionParams<'removeTableColumn'>;
type RemoveTableColumnResult = ActionResult<'removeTableColumn'>;

export const removeTableColumn: ActionHandler<
  RemoveTableColumnParams,
  RemoveTableColumnResult
> = (editor, { tableId, columnName }) => {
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
  const removeHeaderPath = [...tablePath, 1, headerIndex];
  removeNodes(editor, { at: removeHeaderPath });
};
