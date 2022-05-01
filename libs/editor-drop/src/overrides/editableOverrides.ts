import { DOMAttributes } from 'react';
import { ReactEditor } from 'slate-react';
import { createDndState } from '../DnDState';
import { onDragStart } from './onDragStart';
import { onDragEnd } from './onDragEnd';
import { onDrop } from './onDrop';

export const editableOverrides = (
  editor: ReactEditor
): DOMAttributes<HTMLElement> => {
  const state = createDndState();
  return {
    onDragStart: onDragStart(editor, state),
    onDragEnd: onDragEnd(editor, state),
    onDrop: onDrop(editor, state),
  };
};
