import {
  BubbleElement,
  ELEMENT_BUBBLE,
  MyAutoformatRule,
  MyEditor,
  MyNode,
} from '@decipad/editor-types';
import { requireCollapsedSelection } from '@decipad/editor-utils';
import { ELEMENT_PARAGRAPH, getAboveNode, getEditorString, insertNodes, isText } from '@udecode/plate';
import words from 'random-words';

const insertBubble = (digit: string) => (editor: MyEditor): void => {
  const cursor = requireCollapsedSelection(editor);
  const text = getEditorString(editor, {
    anchor: {
      offset: 0,
      path: cursor.path
    },
    focus: cursor
  })

  console.log(cursor, text)

  const emptyElement: Omit<BubbleElement, 'id'> = {
    type: ELEMENT_BUBBLE,
    formula: {
      name: `new_${words(1)}`,
      expression: digit,
    },
    children: [{ text: '' }],
  };

  insertNodes(editor, emptyElement as BubbleElement, { match: isText });
};

const query = (editor: MyEditor) => {
  const cursor = requireCollapsedSelection(editor);
  if(!cursor.path.length) return false;
  const node = getAboveNode(editor, {
    at: cursor.path,
    match: (node: MyNode) => 'type' in node && node.type === ELEMENT_PARAGRAPH
  });
  return !!node;
};

export const numberBubbles: MyAutoformatRule[] = ['0','1','2','3','4','5','6','7','8','9'].map((digit: string) => ({
  mode: 'block',
  type: ELEMENT_BUBBLE,
  triggerAtBlockStart: false,
  match: digit,
  format: insertBubble(digit),
  query
}));

