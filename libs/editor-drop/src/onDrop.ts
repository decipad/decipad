import { DragEventHandler } from 'react';
import { Editor } from 'slate';

export const onDrop =
  (editor: Editor): DragEventHandler =>
  (event) => {
    console.log('onDrop');
    event.stopPropagation();
  };
