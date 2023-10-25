import { getNode, hasNode, insertNodes, isElement } from '@udecode/plate';
import { notAcceptable } from '@hapi/boom';
import { nanoid } from 'nanoid';
import { ELEMENT_PARAGRAPH } from '@decipad/editor-types';
import { Action, ActionParams, ActionResult } from './types';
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
      schemaName: 'CreateResults',
    },
  },
  validateParams: (params): params is ActionParams<'appendText'> =>
    typeof params.markdownText === 'string',
  requiresNotebook: true,
  handler: (editor, { markdownText }) => {
    if (typeof markdownText !== 'string') {
      throw notAcceptable('markdown text should be a string');
    }
    const blocks = markdownText.split('\n\n');
    const newBlockPaths = [];

    for (const block of blocks) {
      const path = appendPath(editor);
      newBlockPaths.push(path);
      insertNodes(
        editor,
        [
          {
            type: ELEMENT_PARAGRAPH,
            id: nanoid(),
            children: [{ text: block }],
          },
        ],
        { at: path }
      );
    }

    return newBlockPaths
      .map((path) => {
        if (hasNode(editor, path)) {
          const node = getNode(editor, path);
          if (isElement(node)) {
            return {
              createdElementId: node.id,
              createdElementType: node.type,
            };
          }
        }
        return undefined;
      })
      .filter(Boolean) as ActionResult<'appendText'>;
  },
};
