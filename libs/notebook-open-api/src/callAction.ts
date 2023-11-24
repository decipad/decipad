import { type MyEditor } from '@decipad/editor-types';
import { type RemoteComputer } from '@decipad/remote-computer';
import { EditorController } from '@decipad/notebook-tabs';
import { notAcceptable } from '@hapi/boom';
import { CustomAction } from './actions/types';
import { gatherNotebookErrors } from './utils/gatherNotebookErrors';
import { NotebookError } from './types';

export interface CallActionOptions<Args extends Record<string, unknown>, Ret> {
  editor: EditorController;
  subEditor: MyEditor;
  computer: RemoteComputer;
  action: CustomAction<Args, Ret>;
  params: unknown;
}

export type CallActionResult<Ret> =
  | Ret
  | { result: Ret; notebookErrors: Array<NotebookError> };

const parseParams = <Args extends Record<string, unknown>, Ret>(
  action: CustomAction<Args, Ret>,
  params: unknown
): Args => {
  try {
    return action.parameterSchema().parse(params) as Args;
  } catch (err) {
    throw notAcceptable((err as Error).message);
  }
};

export const callAction = async <Args extends Record<string, unknown>, Ret>({
  editor,
  subEditor,
  computer,
  action,
  params,
}: CallActionOptions<Args, Ret>): Promise<CallActionResult<Ret>> => {
  const parsedParams = parseParams(action, params);
  let result: CallActionResult<Ret> = await (action.requiresNotebook
    ? action.handler(subEditor, parsedParams)
    : action.handler(parsedParams));

  if (action.requiresNotebook && action.returnsActionResultWithNotebookError) {
    result = {
      result,
      notebookErrors: await gatherNotebookErrors(editor, computer),
    };
  }
  return result;
};
