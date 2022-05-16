import { ELEMENT_CAPTION, MyElement } from '@decipad/editor-types';
import { createNormalizerPluginFactory } from '@decipad/editor-plugins';
import { ElementEntry, NodeEntry } from 'slate';
import { normalizeIdentifierElement } from '@decipad/editor-utils';
import {
  deleteText,
  insertText,
  isElement,
  isText,
  TEditor,
  unwrapNodes,
  Value,
} from '@udecode/plate';

const normalize =
  (editor: TEditor<Value>) =>
  (entry: NodeEntry): boolean => {
    const [node, path] = entry;
    if ((node as MyElement)?.type !== ELEMENT_CAPTION) {
      return false;
    }

    if (!isElement(node)) {
      unwrapNodes(editor, { at: path });
      return true;
    }

    if (node.children.length > 1) {
      deleteText(editor, { at: [...path, 1] });
      return true;
    }

    if (!isText(node.children[0])) {
      deleteText(editor, { at: [...path, 0] });
      return true;
    }

    if (node.children.length < 1) {
      insertText(editor, '', { at: path });
      return true;
    }

    return normalizeIdentifierElement(editor, entry as ElementEntry);
  };

export const createNormalizeCaptionPlugin = createNormalizerPluginFactory({
  name: 'NORMALIZE_CAPTION_PLUGIN',
  elementType: ELEMENT_CAPTION,
  acceptableElementProperties: ['icon', 'color'],
  plugin: normalize,
});
