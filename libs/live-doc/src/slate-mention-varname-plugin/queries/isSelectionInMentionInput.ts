import { PlateEditor } from '@udecode/plate-core';
import { findMentionInput } from './findMentionInput';

export const isSelectionInMentionInput = (editor: PlateEditor): boolean =>
  findMentionInput(editor) !== undefined;
