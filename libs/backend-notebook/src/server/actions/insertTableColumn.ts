import type { ActionHandler } from '.';
import { ActionParams, ActionResult } from '.';
import { findNode, insertNodes } from '@udecode/plate';
import { notFound, notAcceptable } from '@hapi/boom';
import { matchElementId } from '../../utils/matchElementId';
import {
  AnyElement,
  ELEMENT_TABLE,
  ELEMENT_TH,
  TableHeaderElement,
} from '@decipad/editor-types';
import { nanoid } from 'nanoid';

type InsertTableColumnParams = ActionParams<'insertTableColumn'>;
type InsertTableColumnResult = ActionResult<'insertTableColumn'>;

export const insertTableColumn: ActionHandler<
  InsertTableColumnParams,
  InsertTableColumnResult
> = (editor, { tableId, columnName }) => {
  if (typeof tableId !== 'string') {
    throw notAcceptable('elementId should be a string');
  }
  const entry = findNode<AnyElement>(editor, {
    match: matchElementId(tableId),
  });
  if (!entry) {
    throw notFound(`Could not find a table with id ${tableId}`);
  }
  const [table, tablePath] = entry;
  if (table.type !== ELEMENT_TABLE) {
    throw notAcceptable('Element with given id is not a table');
  }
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
