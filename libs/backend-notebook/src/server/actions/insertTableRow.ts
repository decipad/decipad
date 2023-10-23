import { ELEMENT_TD, ELEMENT_TR, TableRowElement } from '@decipad/editor-types';
import { ActionHandler, ActionParams, ActionResult } from '.';
import { getTableById } from './utils/getTablebyId';
import { nanoid } from 'nanoid';
import { insertNodes } from '@udecode/plate';

type InsertTableRowParams = ActionParams<'insertTableRow'>;
type InsertTableRowResult = ActionResult<'insertTableRow'>;

export const insertTableRow: ActionHandler<
  InsertTableRowParams,
  InsertTableRowResult
> = (editor, { tableId, row }) => {
  const [table, tablePath] = getTableById(editor, tableId);
  const columnCount = table.children[1].children.length;

  const tr: TableRowElement = {
    id: nanoid(),
    type: ELEMENT_TR,
    children: Array.from({ length: columnCount }).map((_, colIndex) => ({
      id: nanoid(),
      type: ELEMENT_TD,
      children: [{ text: row[colIndex] ?? '' }],
    })),
  };

  const insertRowIndex = [...tablePath, table.children.length];
  insertNodes(editor, [tr], { at: insertRowIndex });
};
