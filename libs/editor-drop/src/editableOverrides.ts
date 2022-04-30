import { DOMAttributes } from 'react';
import { Editor } from 'slate';
import { onDrop } from './onDrop';

export const editableOverrides = (
  editor: Editor
): DOMAttributes<HTMLElement> => ({
  onDrop: onDrop(editor),
});
