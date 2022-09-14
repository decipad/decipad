/* eslint-disable no-param-reassign */
import {
  ELEMENT_CODE_LINE,
  ELEMENT_EXPRESSION_REF,
  MyEditor,
  MyNodeEntry,
} from '@decipad/editor-types';
import { getNodeChildren, isElement, unwrapNodes } from '@udecode/plate';
import { createNormalizerPluginFactory } from '../../pluginFactories';
import { normalizeExcessProperties } from '../../utils/normalize';

const normalizeCodeLine = (editor: MyEditor) => (entry: MyNodeEntry) => {
  const [node, path] = entry;

  // Code line
  if (isElement(node) && node.type === ELEMENT_CODE_LINE) {
    for (const lineChild of getNodeChildren(editor, path)) {
      const [lineChildNode, lineChildPath] = lineChild;

      if (lineChildNode.type === ELEMENT_EXPRESSION_REF) continue;

      // Children must be text
      if (isElement(lineChildNode)) {
        unwrapNodes(editor, { at: lineChildPath });
        return true;
      }

      // Text must be plain
      if (normalizeExcessProperties(editor, lineChild)) {
        return true;
      }
    }
  }

  return false;
};

export const createNormalizeCodeLinePlugin = createNormalizerPluginFactory({
  name: 'NORMALIZE_CODE_LINE_PLUGIN',
  elementType: ELEMENT_CODE_LINE,
  plugin: normalizeCodeLine,
});
