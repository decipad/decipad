import {
  getNextNode,
  getNodeEntry,
  getParentNode,
  getStartPoint,
  hasNode,
  isCollapsed,
  isText,
  setSelection,
} from '@udecode/plate';
import { createOnCursorChangePluginFactory } from '../../../pluginFactories';
import { isSmartRef } from '../utils/isSmartRef';

export const createSmartRefsCursorPlugin = createOnCursorChangePluginFactory(
  'SMART_REFS_CURSOR_PLUGIN',
  (editor) => (selection) => {
    if (isCollapsed(selection)) {
      const path = selection?.focus.path;
      if (path && hasNode(editor, path)) {
        const [node] = getNodeEntry(editor, path);
        if (isText(node)) {
          const parentNodeEntry = getParentNode(editor, path);
          if (parentNodeEntry) {
            const [parent, parentPath] = parentNodeEntry;
            if (isSmartRef(parent)) {
              const next = getNextNode(editor, { at: parentPath });
              if (next) {
                const [, nextPath] = next;
                if (hasNode(editor, nextPath)) {
                  const newFocus = getStartPoint(editor, nextPath);
                  setSelection(editor, {
                    focus: newFocus,
                    anchor: newFocus,
                  });
                }
              }
            }
          }
        }
      }
    }
  }
);
