import { removeNodes } from '@udecode/plate';
import type { ActionHandler } from '.';
import { matchElementId } from '../../utils/matchElementId';

export const removeElement: ActionHandler = (editor, { elementId }) => {
  removeNodes(editor, { match: matchElementId(elementId as string) });
};
