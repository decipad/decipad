import { insertNodes } from '@udecode/plate';
import {
  ELEMENT_TABLE,
  ELEMENT_TABLE_CAPTION,
  ELEMENT_TABLE_VARIABLE_NAME,
  ELEMENT_TD,
  ELEMENT_TH,
  ELEMENT_TR,
  TableElement,
  TableRowElement,
} from '@decipad/editor-types';
import type { ActionHandler } from '.';
import { appendPath } from '../../utils/appendPath';
import { nanoid } from 'nanoid';
import { ActionParams, ActionResult } from '.';

type AppendTableParams = ActionParams<'appendTable'>;
type AppendTableResult = ActionResult<'appendTable'>;

export const appendTable: ActionHandler<
  AppendTableParams,
  AppendTableResult
> = (editor, { tableName, columnNames, rowCount }) => {
  const table: TableElement = {
    type: ELEMENT_TABLE,
    id: nanoid(),
    children: [
      {
        type: ELEMENT_TABLE_CAPTION,
        id: nanoid(),
        children: [
          {
            type: ELEMENT_TABLE_VARIABLE_NAME,
            id: nanoid(),
            children: [{ text: tableName }],
          },
        ],
      },
      {
        type: ELEMENT_TR,
        id: nanoid(),
        children: columnNames.map((columnName) => ({
          type: ELEMENT_TH,
          id: nanoid(),
          cellType: {
            kind: 'anything',
          },
          children: [
            {
              text: columnName,
            },
          ],
        })),
      },
      ...Array.from({ length: rowCount }).map(
        (): TableRowElement => ({
          type: ELEMENT_TR,
          id: nanoid(),
          children: columnNames.map(() => ({
            type: ELEMENT_TD,
            id: nanoid(),
            children: [{ text: '' }],
          })),
        })
      ),
    ],
  };
  insertNodes(editor, [table], { at: appendPath(editor) });
  return {
    createdElementId: table.id,
    createdElementType: table.type,
  };
};
