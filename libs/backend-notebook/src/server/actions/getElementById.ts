import { findNode } from '@udecode/plate';
import type { ActionHandler } from '.';
import Boom from '@hapi/boom';

export const getElementById: ActionHandler = (editor, { id }) => {
  const node = findNode(editor, { match: { id } })?.[0];
  if (!node) {
    throw Boom.notFound(`Could not find an element with id ${id}`);
  }
  return node;
};
