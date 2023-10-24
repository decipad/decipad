import { notAcceptable } from '@hapi/boom';
import { APIGatewayProxyStructuredResultV2 } from 'aws-lambda';
import stringify from 'json-stringify-safe';
import { getRemoteComputer } from '@decipad/remote-computer';
import type { UserRecord } from '@decipad/backendtypes';
import { actions } from '../actions';
import { getEditor } from './editor/getEditor';
import { Action } from '../actions/types';

export const server = async (
  notebookId: string | undefined,
  actionName: keyof typeof actions,
  params: Record<string, string | undefined>,
  user: UserRecord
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
    result = await action.handler(editor, params, user);
  } else {
    result = await action.handler(params, user);
  }
  return {
    statusCode: 200,
    body: stringify(result),
  };
};
