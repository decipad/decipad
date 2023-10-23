import type { ActionHandler } from '.';
import { ActionParams, ActionResult } from '.';
import { insertNodes } from '@udecode/plate';
import { ELEMENT_TH, TableHeaderElement } from '@decipad/editor-types';
import { nanoid } from 'nanoid';
import { getTableById } from './utils/getTablebyId';

type InsertTableColumnParams = ActionParams<'insertTableColumn'>;
type InsertTableColumnResult = ActionResult<'insertTableColumn'>;

export const insertTableColumn: ActionHandler<
  InsertTableColumnParams,
  InsertTableColumnResult
> = (editor, { tableId, columnName }) => {
  const [table, tablePath] = getTableById(editor, tableId);
  const headerRow = table.children[1];
  const insertHeaderPath = [...tablePath, 1, headerRow.children.length];

  const newHeader: TableHeaderElement = {
    type: ELEMENT_TH,
    id: nanoid(),
    cellType: {
      kind: 'anything',
    },
    children: [{ text: columnName }],
  };

  insertNodes(editor, [newHeader], { at: insertHeaderPath });
  return newHeader;
};
