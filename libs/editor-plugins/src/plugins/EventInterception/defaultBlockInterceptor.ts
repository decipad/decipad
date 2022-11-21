import { EventInterceptor } from '@decipad/editor-types';
import { Transforms, Editor, BaseEditor } from 'slate';
import { findClosestBlockOrColumn } from './findClosestBlockOrColumn';

export const defaultBlockInterceptor: EventInterceptor = (
  editor,
  target,
  ev
): boolean | undefined => {
  const baseEditor = editor as BaseEditor;
  const topLevel = findClosestBlockOrColumn(editor, target[1]);

  if (topLevel == null) {
    return false;
  }

  const nextBlock = Editor.next(baseEditor, { at: topLevel[1] });

  switch (ev.type) {
    case 'delete-text-start': {
      return false;
    }
    case 'delete-text-end': {
      return false;
    }
    case 'delete-block': {
      return false;
    }
    case 'drop': {
      if (nextBlock != null && Editor.hasPath(baseEditor, nextBlock[1])) {
        Transforms.select(baseEditor, Editor.start(baseEditor, nextBlock[1]));
        editor.insertData(ev.event.dataTransfer);
      }
      return false;
    }
    case 'paste': {
      if (nextBlock != null && Editor.hasPath(baseEditor, nextBlock[1])) {
        Transforms.select(baseEditor, Editor.start(baseEditor, nextBlock[1]));
        editor.insertData(ev.event.clipboardData);
      }
      return false;
    }
  }
};
