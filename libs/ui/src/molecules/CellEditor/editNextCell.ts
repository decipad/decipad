import {
  getAboveNode,
  getPointAfter,
  PlateEditor,
  select,
} from '@udecode/plate-common';
import { ELEMENT_TD, TableCellElement } from '@decipad/editor-types';
import { Path } from 'slate';
import { TABLE_CELL_TO_CELL_EDITOR } from './CellEditorDefault';

export const editNextCell = (editor: PlateEditor, currentPath: Path) => {
  const pointAfter = getPointAfter(editor, currentPath);
  if (!pointAfter) return;

  const nextCellEntry = getAboveNode<TableCellElement>(editor, {
    at: pointAfter,
    match: { type: ELEMENT_TD },
  });

  if (!nextCellEntry) {
    select(editor, pointAfter);
    return;
  }

  const [nextCell] = nextCellEntry;
  const cellEditor = TABLE_CELL_TO_CELL_EDITOR.get(nextCell);

  if (!cellEditor) {
    select(editor, pointAfter);
    return;
  }

  cellEditor.startEditing();
};
