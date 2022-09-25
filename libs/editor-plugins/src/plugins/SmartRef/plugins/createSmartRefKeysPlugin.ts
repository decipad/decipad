import {
  getNodeEntry,
  getParentNode,
  getPointBefore,
  hasNode,
  isCollapsed,
  setSelection,
} from '@udecode/plate';
import { createOnKeyDownPluginFactory } from '../../../pluginFactories';
import { isSmartRef } from '../utils/isSmartRef';

export const createSmartRefKeysPlugin = createOnKeyDownPluginFactory({
  name: 'SMART_REF_KEYS_PLUGIN',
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
    }
    return false;
  },
});
