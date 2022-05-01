import { MARK_MAGICNUMBER } from '@decipad/editor-types';
import { isElement, isText } from '@udecode/plate';
import { Editor, Node, NodeEntry, Text, Transforms } from 'slate';
import { createNormalizerPluginFactory } from '../../../pluginFactories';

type MagicNumber = Text & {
  [MARK_MAGICNUMBER]: true;
};

const isMagicNumber = (child: Text): child is MagicNumber => {
  return (child as MagicNumber)[MARK_MAGICNUMBER] === true;
};

export const createNormalizeMagicNumbersPlugin = createNormalizerPluginFactory({
  name: 'NORMALIZE_MAGIC_NUMBERS_PLUGIN',
  plugin:
    (editor: Editor) =>
    ([node, path]: NodeEntry): boolean => {
      if (isElement(node)) {
        const children = Array.from(Node.children(editor, path));
        if (children.length >= 1) {
          const [firstChild] = children[0];
          if (isText(firstChild) && isMagicNumber(firstChild)) {
            const insertAt = [...path, 0];
            Transforms.insertNodes(
              editor,
              {
                text: ' ',
              },
              { at: insertAt }
            );
            return true;
          }

          const [lastChild] = children[children.length - 1];
          if (isText(lastChild) && isMagicNumber(lastChild)) {
            const insertAt = [...path, children.length];
            Transforms.insertNodes(
              editor,
              {
                text: ' ',
              },
              { at: insertAt }
            );
            return true;
          }
        }
      }

      return false;
    },
});
