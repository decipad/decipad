import { insertNodes, isElement } from '@udecode/plate';
import { topLevelBlockKinds, type AnyElement } from '@decipad/editor-types';
import { notAcceptable } from '@hapi/boom';
import type { ActionHandler, ActionParams, ActionResult } from '.';
import { appendPath } from '../../utils/appendPath';

type AppendElementParams = ActionParams<'appendElement'>;
type AppendElementResult = ActionResult<'appendElement'>;

export const appendElement: ActionHandler<
  AppendElementParams,
  AppendElementResult
> = (editor, { element }) => {
  if (!isElement(element) || !topLevelBlockKinds.includes(element.type)) {
    throw notAcceptable('Invalid element');
  }
  insertNodes(editor, [element as AnyElement], { at: appendPath(editor) });
};
