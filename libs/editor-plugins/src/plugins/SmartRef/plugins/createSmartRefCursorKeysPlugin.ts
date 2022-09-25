import { SmartRefElement } from '@decipad/editor-types';
import {
  getNodeEntry,
  getParentNode,
  getPointAfter,
  getPointBefore,
  hasNode,
  isCollapsed,
  isText,
  removeNodes,
  setSelection,
} from '@udecode/plate';
import { NodeEntry } from 'slate';
import { createOnKeyDownPluginFactory } from '../../../pluginFactories';
import { removeSmartRef } from '../transforms';
import { isSmartRef } from '../utils/isSmartRef';

export const createSmartRefCursorKeysPlugin = createOnKeyDownPluginFactory({
  name: 'SMART_REF_CURSOR_KEYS_PLUGIN',
  plugin: (editor) => (event) => {
    if (isCollapsed(editor.selection)) {
      if (event.key === 'ArrowLeft' && !event.altKey && !event.ctrlKey) {
        const focus = editor.selection?.focus;
        if (focus) {
          const before = getPointBefore(editor, focus);
          if (before && hasNode(editor, before.path)) {
            const [, beforePath] = getNodeEntry(editor, before.path);
            const parentEntry = getParentNode(editor, beforePath);
            if (parentEntry) {
              const [parentNode, parentPath] = parentEntry;
              if (isSmartRef(parentNode)) {
                // User is going into void element. Try to move the cursor past it
                const beforeBefore = getPointBefore(editor, parentPath);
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
      }

      if (event.key === 'Backspace') {
        const focus = editor.selection?.focus;
        if (focus) {
          const before = getPointBefore(editor, focus);
          if (before && hasNode(editor, before.path)) {
            const [, beforePath] = getNodeEntry(editor, before.path);
            const parentEntry = getParentNode(editor, beforePath);
            if (parentEntry) {
              const [parentNode] = parentEntry;
              if (isSmartRef(parentNode)) {
                removeSmartRef(
                  editor,
                  parentEntry as NodeEntry<SmartRefElement>
                );
              }
            }
          }
        }
      }
    }

    if (event.key === 'Delete') {
      const focus = editor.selection?.focus;
      if (focus) {
        const after = getPointAfter(editor, focus);
        if (after && hasNode(editor, after.path)) {
          const [afterNode, afterPath] = getNodeEntry(editor, after.path);
          if (isText(afterNode) && isSmartRef(afterNode)) {
            removeNodes(editor, { at: afterPath });
            return true;
          }
          const afterAfter = getPointAfter(editor, after);
          if (afterAfter) {
            const afterAfterEntry = getNodeEntry(editor, afterAfter.path);
            const [afterAfterNode] = afterAfterEntry;
            if (isSmartRef(afterAfterNode)) {
              removeSmartRef(
                editor,
                afterAfterEntry as NodeEntry<SmartRefElement>
              );
            }
          }
        }
      }
    }
    return false;
  },
});
