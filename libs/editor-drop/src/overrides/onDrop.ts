import { DragEventHandler } from 'react';
import { Editor, Range, Transforms } from 'slate';
import { ReactEditor } from 'slate-react';
import { hasTarget, isDOMNode } from '@decipad/editor-utils';
import { DndState } from '../DnDState';

export const onDrop =
  (editor: ReactEditor, state: DndState): DragEventHandler =>
  (event) => {
    event.stopPropagation();
    event.preventDefault();

    if (
      !ReactEditor.isReadOnly(editor) &&
      isDOMNode(event.target) &&
      ReactEditor.hasDOMNode(editor, event.target) &&
      hasTarget(editor, event.target)
    ) {
      // Keep a reference to the dragged range before updating selection
      const draggedRange = editor.selection;

      // Find the range where the drop happened
      const range = ReactEditor.findEventRange(editor, event);
      const data = event.dataTransfer;

      Editor.withoutNormalizing(editor, () => {
        Transforms.select(editor, range);

        if (state.isDragging) {
          if (
            draggedRange &&
            !Range.equals(draggedRange, range) &&
            !Editor.void(editor, { at: range, voids: true })
          ) {
            Transforms.delete(editor, {
              at: draggedRange,
            });
          }
        }

        ReactEditor.insertData(editor, data);
      });

      // When dragging from another source into the editor, it's possible
      // that the current editor does not have focus.
      if (!ReactEditor.isFocused(editor)) {
        ReactEditor.focus(editor);
      }
    }

    state.isDragging = false;
  };

// const onDropColumn = () => {
//   const direction = getHoverDirection(dragItem.id, monitor, thRef, id);
//   if (!direction) return;

//   const dragEntry = findNode(editor, {
//     at: [],
//     match: { id: dragItem.id },
//   });
//   if (!dragEntry) return;
//   const [, dragPath] = dragEntry;

//   ReactEditor.focus(editor);

//   let dropPath: Path | undefined;
//   if (direction === 'right') {
//     dropPath = findNode(editor, { at: [], match: { id } })?.[1];
//     if (!dropPath) return;

//     if (Path.equals(dragPath, Path.next(dropPath))) return;
//   }

//   if (direction === 'left') {
//     const nodePath = findNode(editor, { at: [], match: { id } })?.[1];

//     if (!nodePath) return;
//     dropPath = [...nodePath.slice(0, -1), nodePath[nodePath.length - 1] - 1];

//     if (Path.equals(dragPath, dropPath)) return;
//   }

//   if (direction && dropPath) {
//     const before =
//       Path.isBefore(dragPath, dropPath) && Path.isSibling(dragPath, dropPath);
//     const to = before ? dropPath : Path.next(dropPath);

//     Transforms.moveNodes(editor, {
//       at: dragPath,
//       to,
//     });
//   }
// };
