import { TOperation } from '@udecode/plate';
import { Document } from '@decipad/editor-types';
import { diff } from './diff';

export const suggestEditorChanges = (
  oldVersion: Document,
  newVersion: Document
): TOperation[] => {
  const delta = diff()(oldVersion, newVersion);
  if (!delta) {
    throw new Error('Could not create a delta from old and new version');
  }

  return []; // TODO
};
