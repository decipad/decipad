import { nanoid } from 'nanoid';
import { Path } from 'slate';
import {
  MyEditor,
  DrawElement,
  ELEMENT_DRAW,
  ELEMENT_FREEDRAW,
} from '@decipad/editor-types';
import { requirePathBelowBlock } from '@decipad/editor-utils';
import { insertNodes } from '@udecode/plate';

const getDrawElement = (): DrawElement => ({
  id: nanoid(),
  type: ELEMENT_DRAW,
  children: [
    {
      id: nanoid(),
      type: ELEMENT_FREEDRAW,
      points: [],
      pressures: [],
      __dummy: true, // IMPORTANT
      children: [{ text: '' }],
    },
  ],
});

export const insertDrawBelow = (editor: MyEditor, path: Path): void => {
  insertNodes<DrawElement>(editor, getDrawElement(), {
    at: requirePathBelowBlock(editor, path),
  });
};
