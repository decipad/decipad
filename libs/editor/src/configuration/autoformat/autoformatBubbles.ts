import {
  BubbleElement,
  ELEMENT_BUBBLE,
  MyAutoformatRule,
  MyEditor,
} from '@decipad/editor-types';
import { requireCollapsedSelection } from '@decipad/editor-utils';
import { insertNodes, insertText, isText } from '@udecode/plate';

const convertPrecedingTextWithTriggerToImage = (editor: MyEditor): void => {
  requireCollapsedSelection(editor);

  const emptyElement: Omit<BubbleElement, 'id'> = {
    type: ELEMENT_BUBBLE,
    formula: '400 m',
    children: [{ text: '' }],
  };

  insertText(editor, ' ');
  insertNodes(editor, emptyElement as BubbleElement, { match: isText });
};

export const autoformatBubbles: MyAutoformatRule[] = [
  {
    mode: 'block',
    type: ELEMENT_BUBBLE,
    triggerAtBlockStart: false,
    match: '§',
    format: convertPrecedingTextWithTriggerToImage,
  },
];
