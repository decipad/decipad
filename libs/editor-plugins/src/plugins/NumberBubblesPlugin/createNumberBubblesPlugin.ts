import {
  ELEMENT_NUMBER_BUBBLE,
  MyEditor,
  NumberBubbleElement,
} from '@decipad/editor-types';
import { getCollapsedSelection, isElementOfType } from '@decipad/editor-utils';
import {
  getAboveNode,
  getNextNode,
  getStartPoint,
  insertNodes,
  insertText,
  setSelection,
} from '@udecode/plate';
import { BasePoint } from 'slate';
import { createOnKeyDownPluginFactory } from '../../pluginFactories';

const breakOutOfBubble = (editor: MyEditor, cursor: BasePoint) => {
  const nextNode = getNextNode(editor, { at: cursor });
  if (nextNode) {
    const point = getStartPoint(editor, nextNode[1]);
    setSelection(editor, { anchor: point, focus: point });
    insertText(editor, ' ');
  }
};

const insertNumberBubble = (editor: MyEditor) => {
  const emptyElement: Omit<NumberBubbleElement, 'id'> = {
    type: ELEMENT_NUMBER_BUBBLE,
    children: [{ text: '' }],
  };
  // console.log({ sel: editor.selection });
  insertNodes(editor, emptyElement as NumberBubbleElement);
};

export const createNumberBubblesPlugin = createOnKeyDownPluginFactory({
  name: 'NUMBER_BUBBLES_PLUGIN',
  plugin: (editor) => (event) => {
    const { selection } = editor;

    if (selection) {
      const cursor = getCollapsedSelection(editor); // change to getCollapsedSelection (no throw)
      if (cursor) {
        const nodeEntry = getAboveNode(editor, { at: cursor });
        if (nodeEntry) {
          const node = nodeEntry[0];
          const isBubble = isElementOfType(node, ELEMENT_NUMBER_BUBBLE);

          if (isBubble && !event.key.match(/^([0-9.,/]|Backspace)$/)) {
            breakOutOfBubble(editor, cursor);
          } else if (!isBubble && event.key.match(/[0-9]/)) {
            insertNumberBubble(editor);
          }
        }
      }
    }
  },
});
