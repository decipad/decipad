import { removeNodes } from '@udecode/plate';
import type { ActionHandler } from '.';
import { matchElementId } from '../../utils/matchElementId';
import { ActionParams, ActionResult } from '.';

type RemoveElementParams = ActionParams<'removeElement'>;
type RemoveElementResult = ActionResult<'removeElement'>;

export const removeElement: ActionHandler<
  RemoveElementParams,
  RemoveElementResult
> = (editor, { elementId }) => {
  removeNodes(editor, { match: matchElementId(elementId as string) });
};
