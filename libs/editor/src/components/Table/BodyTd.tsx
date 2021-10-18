import { useEffect } from 'react';
import {
  PlatePluginComponent,
  useEventEditorId,
  useStoreEditorState,
} from '@udecode/plate';
import { Editor, Path, Transforms } from 'slate';
import { ReactEditor, useSelected } from 'slate-react';

import { TdElement } from '@decipad/ui';
import { getDefined } from '@decipad/utils';
import { TableCellType, Td } from '../../plugins/InteractiveTable/table';
import { parseCell } from '../../utils/parseCell';

export const cleanCell = (
  editor: Editor,
  cellType: TableCellType,
  cellPath: Path
): void => {
  const cellTextPath = [...cellPath, 0];
  const currentText = Editor.string(editor, cellPath);

  if (parseCell(cellType, currentText) == null) {
    console.log(editor)
    Editor.withoutNormalizing(editor, () => {
      Transforms.removeNodes(editor, { at: cellTextPath });
      Transforms.insertNodes(editor, { text: '' }, { at: cellTextPath });
    });
    console.log(editor)
  }
};

export const BodyTd: PlatePluginComponent = ({ element, ...props }) => {
  const editor = getDefined(useStoreEditorState(useEventEditorId('focus')));

  const { cellType } = (element as Td).attributes;
  const selected = useSelected();

  useEffect(() => {
    if (selected === false) {
      cleanCell(editor, cellType, ReactEditor.findPath(editor, element));
    }
  }, [editor, element, cellType, selected]);

  return <TdElement element={element} {...props} />;
};
