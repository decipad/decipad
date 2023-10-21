import { findNode } from '@udecode/plate';
import type { ActionHandler } from '.';
import { notFound } from '@hapi/boom';

export const getElementById: ActionHandler = (editor, { elementId }) => {
  const node = findNode(editor, { match: { id: elementId } })?.[0];
  if (!node) {
    throw notFound(`Could not find an element with id ${elementId}`);
  }
  return node;
};
