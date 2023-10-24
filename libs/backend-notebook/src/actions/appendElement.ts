import { insertNodes, isElement } from '@udecode/plate';
import { notAcceptable } from '@hapi/boom';
import { topLevelBlockKinds, type AnyElement } from '@decipad/editor-types';
import type { Action, ActionParams } from './types';
import { appendPath } from '../utils/appendPath';

export const appendElement: Action<'appendElement'> = {
  summary: 'Appends any element to the end of the document',
  responses: {
    '200': {
      description: 'OK',
    },
  },
  validateParams: (params): params is ActionParams<'appendElement'> =>
    isElement(params.element),
  handler: (editor, { element }) => {
    if (!isElement(element) || !topLevelBlockKinds.includes(element.type)) {
      throw notAcceptable('Invalid element');
    }
    insertNodes(editor, [element as AnyElement], { at: appendPath(editor) });
  },
};
