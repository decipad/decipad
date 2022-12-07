/* eslint-disable no-param-reassign */
import { Computer } from '@decipad/computer';
import {
  ELEMENT_CODE_LINE,
  ELEMENT_SMART_REF,
  MyEditor,
  MyNodeEntry,
} from '@decipad/editor-types';
import { assertElementType, normalizeSmartRefs } from '@decipad/editor-utils';
import { getNodeChildren, isElement, unwrapNodes } from '@udecode/plate';
import { createNormalizerPlugin } from '../../pluginFactories';
import { normalizeExcessProperties } from '../../utils/normalize';

export const normalizeCodeChildren = (
  computer: Computer,
  editor: MyEditor,
  [_node, path]: MyNodeEntry
) => {
  const children = Array.from(getNodeChildren(editor, path));
  for (const lineChild of children) {
    const [lineChildNode, lineChildPath] = lineChild;

    // Children must be text or SmartRef
    if (isElement(lineChildNode) && lineChildNode.type !== ELEMENT_SMART_REF) {
      unwrapNodes(editor, { at: lineChildPath });
      return true;
    }

    // add or extend smart refs
    if (normalizeSmartRefs(lineChildNode, lineChildPath, editor, computer)) {
      return true;
    }

    // Text must be plain
    if (
      !isElement(lineChildNode) &&
      normalizeExcessProperties(editor, lineChild)
    ) {
      return true;
    }
  }

  return false;
};

const normalizeCodeLine =
  (computer: Computer) => (editor: MyEditor) => (entry: MyNodeEntry) => {
    assertElementType(entry[0], ELEMENT_CODE_LINE);

    if (normalizeCodeChildren(computer, editor, entry)) {
      return true;
    }

    return false;
  };

export const createNormalizeCodeLinePlugin = (computer: Computer) =>
  createNormalizerPlugin({
    name: 'NORMALIZE_CODE_LINE_PLUGIN',
    elementType: ELEMENT_CODE_LINE,
    plugin: normalizeCodeLine(computer),
  });
