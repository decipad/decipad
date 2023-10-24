import { notAcceptable } from '@hapi/boom';
import { APIGatewayProxyStructuredResultV2 } from 'aws-lambda';
import stringify from 'json-stringify-safe';
import { getRemoteComputer } from '@decipad/remote-computer';
import { actions } from '../actions';
import { getEditor } from './editor/getEditor';
import { Action } from '../actions/types';

export const server = async (
  notebookId: string,
  actionName: keyof typeof actions,
  params: Record<string, unknown>
): Promise<APIGatewayProxyStructuredResultV2> => {
  const action = actions[actionName] as Action<typeof actionName>;
  if (!action) {
    throw notAcceptable(`Unknown function ${action}`);
  }
  const handle = action.handler;
  const computer = await getRemoteComputer();
  const editor = await getEditor({ notebookId, computer });
  if (!action.validateParams(params)) {
    throw notAcceptable('invalid parameters');
  }
  const result = await handle(editor, params);
  return {
    statusCode: 200,
    body: stringify(result),
  };
};
