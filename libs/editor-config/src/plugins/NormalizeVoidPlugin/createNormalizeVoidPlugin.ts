/* eslint-disable no-param-reassign */
import {
  ELEMENT_FETCH,
  ELEMENT_PLOT,
  ELEMENT_TABLE_INPUT,
} from '@decipad/editor-types';
import { isElement, isText, TNode } from '@udecode/plate';
import { Editor, Node, NodeEntry, Transforms } from 'slate';
import { createNormalizerPluginFactory } from '@decipad/editor-plugins';
import { normalizeExcessProperties } from '../../utils/normalize';

const VOID_TYPE_PROPERTIES = {
  [ELEMENT_TABLE_INPUT]: ['tableData'],
  [ELEMENT_FETCH]: [
    'data-auth-url',
    'data-contenttype',
    'data-error',
    'data-external-data-source-id',
    'data-external-id',
    'data-href',
    'data-provider',
    'data-varname',
  ],
  [ELEMENT_PLOT]: [
    'sourceVarName',
    'markType',
    'xColumnName',
    'yColumnName',
    'sizeColumnName',
    'colorColumnName',
    'thetaColumnName',
  ],
};

const normalizeVoid = (editor: Editor) => (entry: NodeEntry) => {
  const [node, path] = entry as NodeEntry<TNode>;

  if (Object.keys(VOID_TYPE_PROPERTIES).includes(node.type)) {
    if (
      normalizeExcessProperties(
        editor,
        entry,
        VOID_TYPE_PROPERTIES[node.type as keyof typeof VOID_TYPE_PROPERTIES]
      )
    ) {
      return true;
    }

    for (const childEntry of Node.children(editor, path)) {
      const [childNode, childPath] = childEntry as NodeEntry<TNode>;

      if (
        isElement(childNode) ||
        (isText(childNode) && childNode.text !== '')
      ) {
        Transforms.delete(editor, { at: childPath });
        return true;
      }
    }
  }

  return false;
};

export const createNormalizeVoidPlugin = createNormalizerPluginFactory({
  name: 'NORMALIZE_VOID_PLUGIN',
  plugin: normalizeVoid,
});
