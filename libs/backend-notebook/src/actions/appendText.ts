import { insertNodes } from '@udecode/plate';
import { notAcceptable } from '@hapi/boom';
import { nanoid } from 'nanoid';
import { ELEMENT_PARAGRAPH, ParagraphElement } from '@decipad/editor-types';
import { Action, ActionParams } from './types';
import { appendPath } from '../utils/appendPath';

export const appendText: Action<'appendText'> = {
  summary: 'Appends markdown text to the end of the notebook',
  description:
    'splits the markdown into separate elements and inserts them one at a time in the notebook',
  parameters: [],
  requestBody: {
    schema: {
      type: 'object',
      properties: {
        markdownText: {
          description: 'the name of the table you want to append',
          type: 'string',
        },
      },
      required: ['markdownText'],
    },
  },
  responses: {
    '200': {
      description: 'OK',
      schemaName: 'AppendResults',
    },
  },
  validateParams: (params): params is ActionParams<'appendText'> =>
    typeof params.markdownText === 'string',
  requiresNotebook: true,
  handler: (editor, { markdownText }) => {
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

    return blocks.map((b) => ({
      createdElementId: b.id,
      createdElementType: b.type,
    }));
  },
};
