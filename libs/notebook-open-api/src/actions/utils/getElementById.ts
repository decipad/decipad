import { findNode, TNodeEntry } from '@udecode/plate-common';
import { notAcceptable, notFound } from '@hapi/boom';
import { matchElementId } from '../../utils/matchElementId';
import { AnyElement, MyEditor } from '@decipad/editor-types';

export const getElementById = <T extends AnyElement>(
  editor: MyEditor,
  id: string,
  type?: T['type']
): TNodeEntry<T> => {
  if (typeof id !== 'string') {
    throw notAcceptable('element id should be a string');
  }
  const entry = findNode<AnyElement>(editor, {
    match: matchElementId(id),
    block: true,
  });
  if (!entry) {
    console.log(editor.children);
    throw notFound(`Could not find an element with id ${id}`);
  }
  const [element, path] = entry;
  if (type && element.type !== type) {
    throw notAcceptable('Element with given id is not a table');
  }
  return [element as T, path];
};
