import { TEditor } from '@udecode/plate';
import invariant from 'tiny-invariant';
import { Awareness } from 'y-protocols/awareness';
import { YjsEditor } from '@decipad/slate-yjs';
import { TCursorEditor } from './types';
import { absolutePositionToRelativePosition } from './utils/cursor';

const AWARENESS: WeakMap<TEditor, Awareness> = new WeakMap();

export const CursorEditor = {
  awareness(editor: TCursorEditor): Awareness {
    const awareness = AWARENESS.get(editor);
    invariant(awareness, 'CursorEditor without attaches awareness');
    return awareness;
  },

  updateCursor: (editor: TCursorEditor): void => {
    try {
      const sharedType = YjsEditor.sharedType(editor);
      const { selection } = editor;

      const anchor =
        selection &&
        absolutePositionToRelativePosition(sharedType, selection.anchor);

      const focus =
        selection &&
        absolutePositionToRelativePosition(sharedType, selection.focus);

      const awareness = CursorEditor.awareness(editor);
      awareness.setLocalState({ ...awareness.getLocalState(), anchor, focus });
    } catch (err) {
      // don't care for now
    }
  },
};

export function withCursor<T extends YjsEditor>(
  editor: T,
  awareness: Awareness
): T & TCursorEditor {
  const e = editor as T & TCursorEditor;

  AWARENESS.set(e, awareness);
  e.awareness = awareness;

  const { onChange, destroy } = editor;

  e.onChange = () => {
    setTimeout(() => {
      try {
        CursorEditor.updateCursor(e);
      } catch (errCursorEditor) {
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
