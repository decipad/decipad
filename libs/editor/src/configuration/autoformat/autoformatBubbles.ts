import {
  BubbleElement,
  ELEMENT_BUBBLE,
  ELEMENT_INLINE_NUMBER,
  InlineNumberElement,
  MyAutoformatRule,
  MyEditor,
} from '@decipad/editor-types';
import { requireCollapsedSelection } from '@decipad/editor-utils';
import { insertNodes, isText } from '@udecode/plate';
import words from 'random-words';
import { isEnabled } from '@decipad/feature-flags';
import { doesSelectionAllowTextStyling } from './doesSelectionAllowTextStyling';

const convertPrecedingTextToBubble = (editor: MyEditor): void => {
  requireCollapsedSelection(editor);

  const emptyElement: Omit<BubbleElement, 'id'> = {
    type: ELEMENT_BUBBLE,
    opened: true,
    formula: {
      name: words(3).join('_'),
      expression: `${Math.floor(Math.random() * 5000)}`,
    },
    children: [{ text: '' }],
  };

  insertNodes(editor, emptyElement as BubbleElement, {
    match: isText,
  });
};

const convertPrecedingTextToInlineNumber = (editor: MyEditor): void => {
  requireCollapsedSelection(editor);

  const emptyElement: Omit<InlineNumberElement, 'id'> = {
    type: ELEMENT_INLINE_NUMBER,
    name: words(3).join('_'),
    children: [{ text: `${Math.floor(Math.random() * 5000)}` }],
  };

  insertNodes(editor, emptyElement as InlineNumberElement, {
    match: isText,
  });
};

export const autoformatBubbles: MyAutoformatRule[] = isEnabled('INLINE_BUBBLES')
  ? [
      {
        mode: 'block',
        type: ELEMENT_BUBBLE,
        triggerAtBlockStart: false,
        match: '+',
        query: doesSelectionAllowTextStyling,
        format: convertPrecedingTextToBubble,
      },

      {
        mode: 'block',
        type: ELEMENT_INLINE_NUMBER,
        triggerAtBlockStart: false,
        match: '§',
        query: doesSelectionAllowTextStyling,
        format: convertPrecedingTextToInlineNumber,
      },
    ]
  : [];
