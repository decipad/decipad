/* eslint-disable no-param-reassign */
import {
  createLiftNodes,
  createRemoveNodes,
  createUnwrapNodes,
} from '@decipad/editor-ops';
import {
  ELEMENT_COLUMNS,
  ELEMENT_DISPLAY,
  ELEMENT_VARIABLE_DEF,
  MyEditor,
  MyNodeEntry,
} from '@decipad/editor-types';
import { getNodeChildren, isElement, isText } from '@udecode/plate';
import { createNormalizerPluginFactory } from '../../pluginFactories';

const normalizeColumns = (editor: MyEditor) => {
  return (entry: MyNodeEntry) => {
    const removeNodes = createRemoveNodes('createNormalizeColumnsPlugin');
    const unwrapNodes = createUnwrapNodes('createNormalizeColumnsPlugin');
    const liftNodes = createLiftNodes('createNormalizeColumnsPlugin');

    const [node, path] = entry;
    if (isElement(node) && node.type === ELEMENT_COLUMNS) {
      for (const childEntry of getNodeChildren(editor, path)) {
        const [childNode, childPath] = childEntry;

        if (
          isText(childNode) ||
          (isElement(childNode) &&
            childNode.type !== ELEMENT_VARIABLE_DEF &&
            childNode.type !== ELEMENT_DISPLAY)
        ) {
          liftNodes(editor, { at: childPath });
          return true;
        }
      }

      if (node.children.length === 0) {
        removeNodes(editor, { at: path });
      }
      if (node.children.length === 1) {
        unwrapNodes(editor, { at: path });
      }
      return true;
    }

    return false;
  };
};

export const createNormalizeColumnsPlugin = createNormalizerPluginFactory({
  name: 'NORMALIZE_COLUMNS_PLUGIN',
  elementType: ELEMENT_COLUMNS,
  plugin: normalizeColumns,
});
