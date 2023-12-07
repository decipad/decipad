import {
  EElement,
  findNode,
  isElement,
  TNodeEntry,
} from '@udecode/plate-common';
import { z } from 'zod';
import { extendZodWithOpenApi } from 'zod-openapi';
import { notAcceptable, notFound } from '@hapi/boom';
import { matchElementId } from '../utils/matchElementId';
import { Action } from './types';
import { replaceText } from './utils/replaceText';
import { MyValue } from '@decipad/editor-types';

extendZodWithOpenApi(z);

export const changeNotebookTitle: Action<'changeNotebookTitle'> = {
  summary: 'Changes the text in a text element',
  parameterSchema: () =>
    z.object({
      newText: z
        .string()
        .openapi({ description: 'the new content of the text element' }),
    }),
  requiresNotebook: true,
  returnsActionResultWithNotebookError: true,
  handler: (editor, { newTitle }) => {
    if (typeof newText !== 'string') {
      throw notAcceptable('elementId should be a string');
    }

    editor.

    return {
      summary: `Changed text`,
    };
  },
};
