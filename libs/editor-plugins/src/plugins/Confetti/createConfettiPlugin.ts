import {
  ELEMENT_PARAGRAPH,
  MyEditor,
  MyNodeEntry,
} from '@decipad/editor-types';
import { getNodeChildren, isElement, unwrapNodes } from '@udecode/plate';
import { createNormalizerPluginFactory } from '../../pluginFactories';

// edge case: if you have the word: 'confettii' and remove the i, the plugin thinks you just typed it.
// potential solution: make a on keydown plugin to prevent this (it cannot be backspace).
const confettiPlugin =
  (editor: MyEditor) =>
  ([node, path]: MyNodeEntry) => {
    const checkedWord = 'confetti';

    if (isElement(node) && node.type === ELEMENT_PARAGRAPH) {
      const nodeText = node.children[0].text;
      const paosition = editor.selection?.focus.offset;
      if (nodeText.slice(0, position).length >= checkedWord.length) {
        const checkWord = nodeText.slice(
          position - checkedWord.length,
          position
        );
        if (checkWord === checkedWord) {
          // eslint-disable-next-line no-console
          console.log('Ladies and gentleman, we got him!');
        }
      }
    }
    return false;
  };

export const createConfettiPlugin = createNormalizerPluginFactory({
  name: 'NORMALIZE_TEXT_CONFETTI',
  plugin: confettiPlugin,
});
