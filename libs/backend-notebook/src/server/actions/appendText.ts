import { insertNodes } from '@udecode/plate';
import { ELEMENT_PARAGRAPH, ParagraphElement } from '@decipad/editor-types';
import { notAcceptable } from '@hapi/boom';
import type { ActionHandler } from '.';
import { appendPath } from '../../utils/appendPath';
import { nanoid } from 'nanoid';

export const appendText: ActionHandler = (editor, { markdownText }) => {
  if (typeof markdownText !== 'string') {
    throw notAcceptable('markdown text should be a string');
  }
  const blocks: ParagraphElement[] = markdownText
    .split('\n\n')
    .map((blockText) => ({
      type: ELEMENT_PARAGRAPH,
      id: nanoid(),
      children: [{ text: blockText.trim() }],
    }));
  insertNodes(editor, blocks, { at: appendPath(editor) });
};
