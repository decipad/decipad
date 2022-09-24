import {
  getNextNode,
  getNodeEntry,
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
        if (isText(node) && isSmartRef(node)) {
          const next = getNextNode(editor, { at: path });
          if (next) {
            const newFocus = getStartPoint(editor, next[1]);
            newFocus.offset += 1; // skip to end character
            setSelection(editor, {
              focus: newFocus,
              anchor: newFocus,
            });
          }
        }
      }
    }
  }
);
