import { findNode } from '@udecode/plate';
import type { ActionHandler } from '.';
import { notFound, notAcceptable } from '@hapi/boom';
import { matchElementId } from '../../utils/matchElementId';
import { ActionParams, ActionResult } from '.';
import { AnyElement } from '@decipad/editor-types';

type GetElementByIdParams = ActionParams<'getElementById'>;
type GetElementByIdResult = ActionResult<'getElementById'>;

export const getElementById: ActionHandler<
  GetElementByIdParams,
  GetElementByIdResult
> = (editor, { elementId }) => {
  if (typeof elementId !== 'string') {
    throw notAcceptable('elementId should be a string');
  }
  const node = findNode<AnyElement>(editor, {
    match: matchElementId(elementId),
  })?.[0];
  if (!node) {
    throw notFound(`Could not find an element with id ${elementId}`);
  }
  return node;
};
