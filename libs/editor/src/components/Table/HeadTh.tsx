import {
  SPEditor,
  PlatePluginComponent,
  useEventEditorId,
  useStoreEditorState,
} from '@udecode/plate';
import { Editor, Node, Path, Transforms } from 'slate';
import { ReactEditor } from 'slate-react';
import { useCallback } from 'react';

import { ThElement } from '@decipad/ui';
import { SerializedType } from '@decipad/language';
import { isInteractiveTable } from '../../plugins/Language/extractTable';

export const changeColumnType = (
  editor: SPEditor,
  path: Path,
  cellType: SerializedType
): void => {
  const columnIndex = path[path.length - 1];
  const [table, tableLoc] =
    Editor.above(editor, {
      at: path,
      match: isInteractiveTable,
    }) ?? [];
  const [th, thLoc] = Editor.node(editor, path) ?? [];

  if (!table || !tableLoc || !th || !thLoc) return;

  Editor.withoutNormalizing(editor, () => {
    const typeAttributes = {
      attributes: { cellType },
    } as unknown as Partial<Node>;

    // Change the type in the header
    Transforms.setNodes(editor, typeAttributes, { at: path });

    // Change the cells in this column
    for (
      let rowIndex = 0;
      rowIndex < table.children[2].children.length;
      rowIndex += 1
    ) {
      const cellPath = [...tableLoc, 2, rowIndex, columnIndex];
      // Change the type in the cell
      Transforms.setNodes(editor, typeAttributes, { at: cellPath });

      const cellTextPath = [...cellPath, 0];
      const currentText = Editor.string(editor, cellTextPath);

      let text = '';
      if (cellType.kind === 'number') {
        if (!Number.isNaN(Number(currentText))) {
          text = currentText;
        }
      } else {
        text = currentText;
      }

      const newNode = { text };

      Transforms.removeNodes(editor, { at: cellTextPath });
      Transforms.insertNodes(editor, newNode, { at: cellTextPath });
    }
  });
};

export const HeadTh: PlatePluginComponent = ({ element, ...props }) => {
  const editor = useStoreEditorState(useEventEditorId('focus'));
  if (!editor) {
    throw new Error('missing editor');
  }

  const onChangeColumnType = useCallback(
    (newType: SerializedType) => {
      changeColumnType(editor, ReactEditor.findPath(editor, element), newType);
    },
    [editor, element]
  );

  return (
    <ThElement
      {...props}
      element={element}
      onChangeColumnType={onChangeColumnType}
    />
  );
};
