import { MyEditor } from '@decipad/editor-types';
import { setSlateFragment } from '@decipad/editor-utils';
import { DragEvent, RefObject } from 'react';
import { DRAG_SMART_CELL } from '@decipad/editor-plugins';

export const onDragStartSmartCell =
  (editor: MyEditor, { ref }: { ref?: RefObject<Element> } = {}) =>
  (expression: string) =>
  (e: DragEvent) => {
    // eslint-disable-next-line no-param-reassign
    editor.dragging = DRAG_SMART_CELL;

    setSlateFragment(e.dataTransfer, [expression]);

    editor.setFragmentData(e.dataTransfer, 'drag');

    // This is needed to make it draggable.
    e.dataTransfer.setData('text', '');
    if (ref?.current) {
      e.dataTransfer.setDragImage(ref.current, 0, 0);
    }
    e.dataTransfer.dropEffect = 'copy';
  };
