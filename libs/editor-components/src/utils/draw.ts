import { nanoid } from 'nanoid';
import { Path } from 'slate';
import { Array as YArray } from 'yjs';
import {
  MyEditor,
  DrawElement,
  ELEMENT_EXCALIDRAW,
} from '@decipad/editor-types';
import { requirePathBelowBlock } from '@decipad/editor-utils';
import { insertNodes } from '@udecode/plate';

const getDrawElement = (): DrawElement => ({
  id: nanoid(),
  type: ELEMENT_EXCALIDRAW,
  elements: new YArray(),
  keepSync: ['elements'],
  children: [{ text: '' }],
});

export const insertDrawBelow = (editor: MyEditor, path: Path): void => {
  insertNodes<DrawElement>(editor, getDrawElement(), {
    at: requirePathBelowBlock(editor, path),
  });
};
