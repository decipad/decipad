import {
  getEndPoint,
  getNextNode,
  getNodeEntry,
  getPreviousNode,
  getStartPoint,
  hasNode,
  isCollapsed,
  isText,
  setSelection,
  toDOMNode,
} from '@udecode/plate';
import { BasePoint } from 'slate';
import { createOnCursorChangePluginFactory } from '../../../pluginFactories';
import { isMagicNumber } from '../utils/isMagicNumber';

export const createMagicNumberCursorPlugin = createOnCursorChangePluginFactory(
  'MAGIC_NUMBER_CURSOR_PLUGIN',
  (editor) => (selection) => {
    if (isCollapsed(selection)) {
      const path = selection?.focus.path;
      if (path && hasNode(editor, path)) {
        const [node] = getNodeEntry(editor, path);
        const domNode = toDOMNode(editor, node);

        if (isText(node) && domNode) {
          const backwards = selection.focus.offset !== 0;

          if (!domNode.isContentEditable) {
            let newFocus: BasePoint | null = null;

            if (backwards) {
              const end = getStartPoint(editor, path);
              const next = getPreviousNode(editor, { at: end });
              newFocus = next ? getEndPoint(editor, next[1]) : null;
            } else {
              const start = getEndPoint(editor, path);
              const prev = getNextNode(editor, { at: start });
              newFocus = prev ? getStartPoint(editor, prev[1]) : null;
            }

            if (newFocus) {
              setSelection(editor, {
                focus: newFocus,
                anchor: newFocus,
              });
            }
          }
        }

        if (isText(node) && isMagicNumber(node)) {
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
