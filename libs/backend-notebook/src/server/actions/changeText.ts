import { findNode, isElement, insertText } from '@udecode/plate';
import { notAcceptable, notFound } from '@hapi/boom';
import type { ActionHandler } from '.';
import { matchElementId } from '../../utils/matchElementId';
import { ActionParams, ActionResult } from '.';

type ChangeTextParams = ActionParams<'changeText'>;
type ChangeTextResult = ActionResult<'changeText'>;

export const changeText: ActionHandler<ChangeTextParams, ChangeTextResult> = (
  editor,
  { elementId, newText }
) => {
  if (typeof elementId !== 'string') {
    throw notAcceptable('elementId should be a string');
  }
  if (typeof newText !== 'string') {
    throw notAcceptable('elementId should be a string');
  }
  const entry = findNode(editor, { match: matchElementId(elementId) });
  if (!entry) {
    throw notFound(`Could not find an element with id ${elementId}`);
  }
  if (!isElement(entry[0])) {
    throw notAcceptable(`node with id ${elementId} is not an element`);
  }
  insertText(editor, newText, { at: entry[1] });
};
