import { notAcceptable } from '@hapi/boom';
import { APIGatewayProxyStructuredResultV2 } from 'aws-lambda';
import stringify from 'json-stringify-safe';
import { getRemoteComputer } from '@decipad/remote-computer';
import { actions } from './actions/actions';
import { getEditor } from './editor/getEditor';

export const server = async (
  notebookId: string,
  action: string,
  params: Record<string, unknown>
): Promise<APIGatewayProxyStructuredResultV2> => {
  const handle = actions[action as keyof typeof actions];
  if (!handle) {
    throw notAcceptable(`Unknown function ${action}`);
  }
  const computer = await getRemoteComputer();
  const editor = await getEditor({ notebookId, computer });
  const result = await handle(editor, params);
  return {
    statusCode: 200,
    body: stringify(result),
  };
};
