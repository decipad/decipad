/* eslint-disable no-param-reassign */
import { ELEMENT_LINK, MyNodeEntry } from '@decipad/editor-types';
import {
  getNodeChildren,
  getNodeString,
  isElement,
  TEditor,
  unwrapNodes,
  Value,
} from '@udecode/plate';
import { createNormalizerPluginFactory } from '../../pluginFactories';
import { normalizeExcessProperties } from '../../utils/normalize';

const normalizeLink = (editor: TEditor<Value>) => (entry: MyNodeEntry) => {
  const [node, path] = entry;

  if (isElement(node) && node.type === ELEMENT_LINK) {
    if (normalizeExcessProperties(editor, entry, ['url'])) {
      return true;
    }

    if (!('url' in node) || getNodeString(node) === '') {
      unwrapNodes(editor, { at: path });
      return true;
    }

    for (const childEntry of getNodeChildren(editor, path)) {
      const [childNode, childPath] = childEntry;

      if (isElement(childNode)) {
        unwrapNodes(editor, { at: childPath });
        return true;
      }
    }
  }

  return false;
};

export const createNormalizeLinkPlugin = createNormalizerPluginFactory({
  name: 'NORMALIZE_LINK_PLUGIN',
  plugin: normalizeLink,
});
