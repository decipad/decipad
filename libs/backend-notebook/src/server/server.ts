import { notAcceptable } from '@hapi/boom';
import type { APIGatewayProxyStructuredResultV2 } from 'aws-lambda';
import stringify from 'json-stringify-safe';
import { getRemoteComputer } from '@decipad/remote-computer';
import { actions } from '../actions';
import { getEditor } from './editor/getEditor';
import type { Action } from '../actions/types';

export const server = async (
  notebookId: string | undefined,
  actionName: keyof typeof actions,
  params: Record<string, unknown>
): Promise<APIGatewayProxyStructuredResultV2> => {
  const action = actions[actionName] as Action<typeof actionName>;
  if (!action) {
    throw notAcceptable(`Unknown function ${action}`);
  }
  const computer = await getRemoteComputer();

  if (!action.validateParams(params)) {
    throw notAcceptable('invalid parameters');
  }
  let result: ReturnType<typeof action.handler>;
  if (action.requiresNotebook) {
    if (!notebookId || typeof notebookId !== 'string') {
      throw notAcceptable('need notebookId in query string parameter');
    }
    const editor = await getEditor({ notebookId, computer });
    result = await action.handler(editor, params);
  } else {
    result = await action.handler(params);
  }
  return {
    statusCode: 200,
    body: stringify(result),
  };
};
