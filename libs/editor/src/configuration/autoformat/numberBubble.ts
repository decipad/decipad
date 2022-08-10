import {
  BubbleElement,
  ELEMENT_NUMBER_BUBBLE,
  MyAutoformatRule,
  MyEditor,
  MyNode,
} from '@decipad/editor-types';
import { requireCollapsedSelection } from '@decipad/editor-utils';
import { ELEMENT_PARAGRAPH, getAboveNode, getEditorString, getPreviousNode, insertNodes, isText } from '@udecode/plate';

const insertBubble = (digit: string) => (editor: MyEditor): void => {
  const cursor = requireCollapsedSelection(editor);
  const prevNode = getPreviousNode(editor, {
    at: cursor.path
  });
  const text = getEditorString(editor, {
    anchor: {
      offset: 0,
      path: cursor.path.slice(0,-1)
    },
    focus: cursor
  })
  console.log({text, cursor, prevNode})
  

  const emptyElement: Omit<BubbleElement, 'id'> = {
    type: ELEMENT_NUMBER_BUBBLE,
    children: [{ text: digit }],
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
  type: ELEMENT_NUMBER_BUBBLE,
  triggerAtBlockStart: false,
  match: digit,
  format: insertBubble(digit),
  query
}));

