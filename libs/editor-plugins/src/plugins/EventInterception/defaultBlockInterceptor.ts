import { EventInterceptor } from '@decipad/editor-types';
import { Transforms, Editor, BaseEditor } from 'slate';

// TODO support blocks inside columns
export const defaultBlockInterceptor: EventInterceptor = (editor, target, ev) => {
  const baseEditor = editor as BaseEditor
  switch (ev.type) {
    case 'delete-block': {
      Transforms.delete(baseEditor, {
        at: target[1]
      })
      return false
    }
    case 'drop': {
      const nextBlock = [target[1][0] + 1]
      Transforms.select(baseEditor, Editor.start(baseEditor, nextBlock));
      editor.insertData(ev.event.dataTransfer);
      return false
    }
    case 'paste': {
      const nextBlock = [target[1][0] + 1]
      Transforms.select(baseEditor, Editor.start(baseEditor, nextBlock));
      editor.insertData(ev.event.clipboardData);
      return false
    }
  }

  return false
}
