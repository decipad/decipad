import { isCollapsed, isText } from '@udecode/plate';
import { Editor, Transforms } from 'slate';
import { createOnKeyDownPluginFactory } from '../../../pluginFactories';
import { isMagicNumber } from '../utils/isMagicNumber';

export const createMagicCursorKeysPlugin = createOnKeyDownPluginFactory({
  name: 'MAGIC_CURSOR_KEYS_PLUGIN',
  plugin: (editor) => (event) => {
    if (
      isCollapsed(editor.selection) &&
      event.key === 'ArrowLeft' &&
      !event.altKey &&
      !event.ctrlKey
    ) {
      const focus = editor.selection?.focus;
      if (focus) {
        const before = Editor.before(editor, focus);
        if (before && Editor.hasPath(editor, before.path)) {
          const [beforeNode, beforePath] = Editor.node(editor, before.path);
          if (isText(beforeNode) && isMagicNumber(beforeNode)) {
            // User is going into void element. Try to move the cursor past it
            const beforeBefore = Editor.before(editor, beforePath);
            if (beforeBefore) {
              Transforms.setSelection(editor, {
                focus: beforeBefore,
                anchor: beforeBefore,
              });
            }
          }
        }
      }
    }
  },
});
