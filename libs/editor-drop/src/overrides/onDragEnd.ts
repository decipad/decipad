import { DragEventHandler } from 'react';
import { ReactEditor } from 'slate-react';
import { DndState } from '../DnDState';

export const onDragEnd =
  (_editor: ReactEditor, state: DndState): DragEventHandler =>
  (event) => {
    event.stopPropagation();
    event.preventDefault();

    // When dropping on a different droppable element than the current editor,
    // `onDrop` is not called. So we need to clean up in `onDragEnd` instead.
    // Note: `onDragEnd` is only called when `onDrop` is not called
    state.isDragging = false;
  };
