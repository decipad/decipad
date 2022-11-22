import {
  getEndPoint,
  getNextNode,
  getNodeEntry,
  getPreviousNode,
  getStartPoint,
  isCollapsed,
  isText,
  TDescendant,
  TOperation,
} from '@udecode/plate';
import { BasePoint, BaseSelection, Path } from 'slate';
import { MyEditor, MyElement, ELEMENT_CODE_LINE } from '@decipad/editor-types';
import { createOverrideApplyPluginFactory } from '../../pluginFactories';

const pluginKey = 'SKIP_HIDDEN_ELEMENTS_PLUGIN';
// const ALLOW_HIDING_ELEMENTS = [ELEMENT_CODE_LINE];

export const createSkipHiddenElementsPlugin = createOverrideApplyPluginFactory({
  name: pluginKey,

  plugin: (editor, apply) => {
    return (operation) => {
      const newSelection = getNewCollapsedSelection(editor, operation);
      if (newSelection) {
        const { path } = newSelection.anchor;
        // FIXME: we cannot detect shadow elements because it's in react state
        // proper solution is fixing slate-react to support contenteditable=false
        // see ENG-1188
        const isInShadow = isElementInShadow(editor, path);
        if (!isInShadow) return apply(operation);

        const [node] = getNodeEntry(editor, path);

        if (isText(node)) {
          const backwards = newSelection.focus.offset !== 0;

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
            const newProperties = {
              focus: newFocus,
              anchor: newFocus,
            };
            return apply({
              ...operation,
              newProperties,
            });
          }
        }
      }

      const removedNode = getRemovedNode(editor, operation);

      if (removedNode) {
        return;
      }

      return apply(operation);
    };
  },
});

const getNewCollapsedSelection = (
  editor: MyEditor,
  operation: TOperation
): BaseSelection | null => {
  const { type } = operation;

  if (type !== 'set_selection') return null;

  if (!editor.selection) return null;
  if (!operation.newProperties) return null;

  const selection: BaseSelection = {
    ...editor.selection,
    ...operation.newProperties,
  };

  if (!isCollapsed(selection)) return null;

  return selection;
};

const getRemovedNode = (
  _editor: MyEditor,
  operation: TOperation
): TDescendant | null => {
  const { type, node } = operation;

  if (type !== 'remove_node') return null;

  return node;
};

const isElementInShadow = (editor: MyEditor, path: Path) => {
  const rootLevel: Path = [path[0]];
  const [blockElement] = getNodeEntry<MyElement>(editor, rootLevel);

  if (blockElement.type === ELEMENT_CODE_LINE) {
    // FIXME: we cannot detect shadow elements because it's in react state
    // FIXME: get rid of this hack
    //   return blockElement.isUnpinned;
  }

  return false;
};
