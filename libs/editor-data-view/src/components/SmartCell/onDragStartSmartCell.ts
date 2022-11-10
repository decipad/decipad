import { MyEditor } from '@decipad/editor-types';
import { setSlateFragment } from '@decipad/editor-utils';
import { DragEvent } from 'react';

export const DRAG_SMART_CELL = 'smart-cell';

export const onDragStartSmartCell =
  (editor: MyEditor) => (expression: string) => (e: DragEvent) => {
    // eslint-disable-next-line no-param-reassign
    editor.dragging = DRAG_SMART_CELL;

    console.log(expression);

    setSlateFragment(e.dataTransfer, [expression]);

    editor.setFragmentData(e.dataTransfer, 'drag');
  };
