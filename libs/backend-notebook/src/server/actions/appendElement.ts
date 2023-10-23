import { insertNodes, isElement } from '@udecode/plate';
import { topLevelBlockKinds, type AnyElement } from '@decipad/editor-types';
import { notAcceptable } from '@hapi/boom';
import type { ActionHandler } from '.';
import { appendPath } from '../../utils/appendPath';

export const appendElement: ActionHandler = (editor, element) => {
  if (!isElement(element) || !topLevelBlockKinds.includes(element.type)) {
    throw notAcceptable('Invalid element');
  }
  insertNodes(editor, [element as AnyElement], { at: appendPath(editor) });
};
