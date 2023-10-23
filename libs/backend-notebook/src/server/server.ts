import { notAcceptable } from '@hapi/boom';
import { APIGatewayProxyStructuredResultV2 } from 'aws-lambda';
import { actions } from './actions';
import { getEditor } from './editor/getEditor';
import stringify from 'json-stringify-safe';

export const server = async (
  notebookId: string,
  action: string,
  params: Record<string, unknown>
): Promise<APIGatewayProxyStructuredResultV2> => {
  const handle = actions[action as keyof typeof actions];
  if (!handle) {
    throw notAcceptable(`Unknown function ${action}`);
  }
  const editor = await getEditor(notebookId);
  const result = await handle(editor, params);
  return {
    statusCode: 200,
    body: stringify(result),
  };
};
