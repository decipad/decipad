import { DragEventHandler } from 'react';
import { Editor, Transforms } from 'slate';
import { ReactEditor } from 'slate-react';
import { hasTarget } from '@decipad/editor-utils';
import { DndState } from '../DnDState';

export const onDragStart =
  (editor: ReactEditor, state: DndState): DragEventHandler =>
  (event) => {
    event.stopPropagation();
    event.preventDefault();

    if (!ReactEditor.isReadOnly(editor) && hasTarget(editor, event.target)) {
      const node = ReactEditor.toSlateNode(editor, event.target);
      const path = ReactEditor.findPath(editor, node);
      const voidMatch =
        Editor.isVoid(editor, node) ||
        Editor.void(editor, { at: path, voids: true });

      // If starting a drag on a void node, make sure it is selected
      // so that it shows up in the selection's fragment.
      if (voidMatch) {
        const range = Editor.range(editor, path);
        Transforms.select(editor, range);
      }

      state.isDragging = true;

      ReactEditor.setFragmentData(editor, event.dataTransfer, 'drag');
    }
  };
