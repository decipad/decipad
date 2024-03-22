import { ELEMENT_CAPTION, MyEditor, MyNodeEntry } from '@decipad/editor-types';
import {
  NormalizerReturnValue,
  createNormalizerPluginFactory,
} from '@decipad/editor-plugins';
import { normalizeIdentifierElement } from '@decipad/editor-utils';
import {
  deleteText,
  getChildren,
  insertText,
  isElement,
  isText,
  unwrapNodes,
} from '@udecode/plate-common';
import { RemoteComputer } from '@decipad/remote-computer';
import { generateSliderName } from '@decipad/utils';

const normalize =
  (computer: RemoteComputer) =>
  (editor: MyEditor) =>
  (entry: MyNodeEntry): NormalizerReturnValue => {
    const [node, path] = entry;
    if (isElement(node) && node.type !== ELEMENT_CAPTION) {
      return false;
    }

    if (!isElement(node)) {
      return () => unwrapNodes(editor, { at: path });
    }

    if (node.children.length > 1) {
      return () => deleteText(editor, { at: [...path, 1] });
    }

    if (!isText(node.children[0])) {
      return () => deleteText(editor, { at: [...path, 0] });
    }

    if (node.children.length < 1) {
      return () => insertText(editor, '', { at: path });
    }

    const [text] = getChildren(entry);
    return normalizeIdentifierElement(editor, text, () =>
      computer.getAvailableIdentifier(generateSliderName())
    );
  };

export const createNormalizeCaptionPlugin = (computer: RemoteComputer) =>
  createNormalizerPluginFactory({
    name: 'NORMALIZE_CAPTION_PLUGIN',
    elementType: ELEMENT_CAPTION,
    acceptableElementProperties: ['icon', 'color'],
    plugin: normalize(computer),
  });
