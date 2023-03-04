import {
  getNodeEntry,
  getPointAfter,
  getPointBefore,
  hasNode,
  isCollapsed,
  isText,
  setSelection,
} from '@udecode/plate';
import { createRemoveNodes } from '@decipad/editor-ops';
import { createOnKeyDownPluginFactory } from '../../../pluginFactories';
import { isMagicNumber } from '../utils/isMagicNumber';

export const createMagicCursorKeysPlugin = createOnKeyDownPluginFactory({
  name: 'MAGIC_CURSOR_KEYS_PLUGIN',
  plugin: (editor) => (event) => {
    if (isCollapsed(editor.selection)) {
      if (event.key === 'ArrowLeft' && !event.altKey && !event.ctrlKey) {
        const focus = editor.selection?.focus;
        if (focus) {
          const before = getPointBefore(editor, focus);
          if (before && hasNode(editor, before.path)) {
            const [beforeNode, beforePath] = getNodeEntry(editor, before.path);
            if (isText(beforeNode) && isMagicNumber(beforeNode)) {
              // User is going into void element. Try to move the cursor past it
              const beforeBefore = getPointBefore(editor, beforePath);
              if (beforeBefore) {
                setSelection(editor, {
                  focus: beforeBefore,
                  anchor: beforeBefore,
                });
                return true;
              }
            }
          }
        }
      }

      if (event.key === 'Backspace') {
        const focus = editor.selection?.focus;
        if (focus) {
          const before = getPointBefore(editor, focus);
          if (before && hasNode(editor, before.path)) {
            const beforeBefore = getPointBefore(editor, before);
            if (beforeBefore) {
              const [beforeNode, beforePath] = getNodeEntry(
                editor,
                beforeBefore.path
              );
              if (isText(beforeNode) && isMagicNumber(beforeNode)) {
                removeNodes(editor, { at: beforePath });
                return true;
              }
            }
          }
        }
      }
    }

    if (event.key === 'Delete') {
      const removeNodes = createRemoveNodes('createMagicCursorKeysPlugin');

      const focus = editor.selection?.focus;
      if (focus) {
        const after = getPointAfter(editor, focus);
        if (after && hasNode(editor, after.path)) {
          const [afterNode, afterPath] = getNodeEntry(editor, after.path);
          if (isText(afterNode) && isMagicNumber(afterNode)) {
            removeNodes(editor, { at: afterPath });
            return true;
          }
          const afterAfter = getPointAfter(editor, after);
          if (afterAfter) {
            const [afterAfterNode, afterAfterPath] = getNodeEntry(
              editor,
              afterAfter.path
            );
            if (isText(afterAfterNode) && isMagicNumber(afterAfterNode)) {
              removeNodes(editor, { at: afterAfterPath });
              return true;
            }
          }
        }
      }
    }
    return false;
  },
});
