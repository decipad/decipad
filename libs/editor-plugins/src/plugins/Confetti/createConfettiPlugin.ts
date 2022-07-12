import { MyEditor } from '@decipad/editor-types';
import {
  ELEMENT_PARAGRAPH,
  getNodeString,
  getParentNode,
} from '@udecode/plate';
import { isElementOfType } from '@decipad/editor-utils';
import { Range } from 'slate';
import { createOnKeyDownPluginFactory } from '../../pluginFactories';
import confetti from 'canvas-confetti';

export const createConfettiPlugin = createOnKeyDownPluginFactory({
  name: 'NORMALIZE_TEXT_CONFETTI',
  plugin: (editor: MyEditor) => (event) => {
    const checkedWord = 'confetti';
    const { selection } = editor;

    if (!selection) return;
    // Gets the parent node from where the cursor is.
    const cursor = Range.start(selection);
    const parentNode = getParentNode(editor, cursor);

    if (!parentNode) return;

    const [node] = parentNode;
    const nodeText = getNodeString(node) + event.key;

    if (isElementOfType(node, ELEMENT_PARAGRAPH)) {
      const position = cursor.offset + 1;
      if (nodeText.slice(0, position).length >= checkedWord.length) {
        const checkWord = nodeText.slice(
          position - checkedWord.length,
          position
        );
        if (checkWord === checkedWord) {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
          });
        }
      }
    }
  },
});
