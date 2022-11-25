import { TEditor } from '@udecode/plate';
import invariant from 'tiny-invariant';
import { Awareness } from 'y-protocols/awareness';
import { YjsEditor } from './yjsEditor';

const AWARENESS: WeakMap<TEditor, Awareness> = new WeakMap();

export interface CursorEditor extends YjsEditor {
  awareness: Awareness;
  destroy: () => void;
}

export const CursorEditor = {
  awareness(editor: CursorEditor): Awareness {
    const awareness = AWARENESS.get(editor);
    invariant(awareness, 'CursorEditor without attaches awareness');
    return awareness;
  },

  updateCursor: (editor: CursorEditor): void => {
    try {
      const { selection } = editor;

      const { anchor } = selection ?? {};
      const { focus } = selection ?? {};

      const awareness = CursorEditor.awareness(editor);
      const newState = { ...awareness.getLocalState(), anchor, focus };
      awareness.setLocalState(newState);
    } catch (err) {
      // don't care for now
    }
  },
};

export function withCursor<T extends YjsEditor>(
  editor: T,
  awareness: Awareness
): T & CursorEditor {
  const e = editor as T & CursorEditor;

  AWARENESS.set(e, awareness);
  e.awareness = awareness;

  const { onChange, destroy } = editor;

  e.onChange = () => {
    setTimeout(() => {
      try {
        CursorEditor.updateCursor(e);
      } catch (err) {
        // do nothing, not important
      }
    }, 0);

    onChange();
  };

  e.destroy = () => {
    e.onChange = onChange;
    destroy.call(e);
  };

  return e;
}
