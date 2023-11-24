import {
  getNode,
  hasNode,
  insertNodes,
  TNodeEntry,
  withoutNormalizing,
} from '@udecode/plate-common';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import { notAcceptable } from '@hapi/boom';
import { ELEMENT_TD, MyEditor, TableCellElement } from '@decipad/editor-types';
import { replaceText } from './utils/replaceText';
import { getDefined } from '@decipad/utils';
import { Action, RequiresNotebookAction } from './types';
import { getTableById } from './utils/getTablebyId';
import { insertTableRow } from './insertTableRow';

export const fillTable: Action<'fillTable'> = {
  summary: 'fills the table data',
  parameterSchema: () =>
    z.object({
      tableId: z.string().describe('the id of the table you want to fill'),
      rowsData: z
        .array(z.array(z.string().describe('a cell')).describe('a row of data'))
        .describe('the content of the table, row by row'),
    }),
  requiresNotebook: true,
  returnsActionResultWithNotebookError: true,
  handler: (editor: MyEditor, { tableId, rowsData }) => {
    const [table, tablePath] = getTableById(editor, tableId);
    const columnCount = table.children[1].children.length;

    withoutNormalizing(editor, () => {
      rowsData.forEach((row, rowIndex) => {
        if (row.length > columnCount) {
          throw notAcceptable(`this table only has ${columnCount} columns`);
        }
        const rowPath = [...tablePath, rowIndex + 2];
        if (!hasNode(editor, rowPath)) {
          (insertTableRow as RequiresNotebookAction<'insertTableRow'>).handler(
            editor,
            {
              tableId,
              row,
            }
          );
        }
        row.forEach((cell, columnIndex) => {
          const cellPath = [...rowPath, columnIndex];
          if (!hasNode(editor, cellPath)) {
            const newCell: TableCellElement = {
              id: nanoid(),
              type: ELEMENT_TD,
              children: [{ text: cell }],
            };
            insertNodes(editor, [newCell], { at: cellPath });
          } else {
            const entry = [
              getDefined(getNode(editor, cellPath)),
              cellPath,
            ] as TNodeEntry<TableCellElement>;
            replaceText(editor, entry, cell);
          }
        });
      });
    });
  },
};
