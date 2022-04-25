import {
  ELEMENT_TABLE,
  ELEMENT_TABLE_CAPTION,
  ELEMENT_TD,
  ELEMENT_TH,
  ELEMENT_TR,
} from '@decipad/editor-types';
import { insertNodes, TDescendant, TEditor } from '@udecode/plate';
import { Path } from 'slate';
import { requirePathBelowBlock } from '@decipad/editor-utils';

const initialTableElement = {
  type: ELEMENT_TABLE,
  children: [
    {
      type: ELEMENT_TABLE_CAPTION,
      children: [{ text: 'Table1' }],
    },
    {
      type: ELEMENT_TR,
      children: [
        {
          type: ELEMENT_TH,
          cellType: { kind: 'string' },
          children: [{ text: 'Title' }],
        },
        {
          type: ELEMENT_TH,
          cellType: { kind: 'number' },
          children: [{ text: 'Donation' }],
        },
        {
          type: ELEMENT_TH,
          cellType: { kind: 'date', date: 'month' },
          children: [{ text: 'Recorded' }],
        },
      ],
    },
    {
      type: ELEMENT_TR,
      children: [
        {
          type: ELEMENT_TD,
          children: [{ text: '' }],
        },
      ],
    },
    {
      type: ELEMENT_TR,
      children: [
        {
          type: ELEMENT_TD,
          children: [{ text: '' }],
        },
      ],
    },
    {
      type: ELEMENT_TR,
      children: [
        {
          type: ELEMENT_TD,
          children: [{ text: '' }],
        },
      ],
    },
  ],
} as const;

export const insertTableBelow = (editor: TEditor, path: Path): void => {
  insertNodes<TDescendant>(editor, initialTableElement, {
    at: requirePathBelowBlock(editor, path),
  });
};
