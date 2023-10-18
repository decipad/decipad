import {
  authenticate,
  isValidAuthResult,
  AuthResult,
} from '@decipad/services/authentication';
import { onConnect as onSyncConnect } from '@decipad/sync-connection-lambdas';
import { onConnect as onChatAgentConnect } from '@decipad/backend-notebook-assistant';
import { getDefined } from '@decipad/utils';
import { trace } from '@decipad/backend-trace';
import Boom, { boomify, notAcceptable } from '@hapi/boom';
import {
  APIGatewayProxyHandlerV2,
  APIGatewayProxyEventQueryStringParameters,
} from 'aws-lambda';
import EventEmitter from 'events';
import { resource } from '@decipad/backend-resources';
import { docIdFromPath } from '../path';
import { TWSRequestEvent } from '../../types';

EventEmitter.defaultMaxListeners = 1000;

const notebooks = resource('notebook');

interface SyncConnectHandlerParams {
  connId: string;
  resources: string[];
  auth: AuthResult[];
  protocol: number;
  qs: APIGatewayProxyEventQueryStringParameters;
}

const handleSyncConnect = async ({
  connId,
  resources,
  auth,
  protocol,
  qs,
}: SyncConnectHandlerParams) => {
  const versionName = qs.version ?? '';
  await onSyncConnect({
    connId,
    resources,
    versionName,
    auth,
    protocol,
  });
};

interface AgentChatConnectHandlerParams {
  connId: string;
  resources: string[];
  auth: AuthResult[];
  protocol: string;
}

const handleAgentConnect = async (params: AgentChatConnectHandlerParams) =>
  onChatAgentConnect(params);

const handle: APIGatewayProxyHandlerV2 = async (event: TWSRequestEvent) => {
  try {
    const authResult = (await authenticate(event)).filter(isValidAuthResult);

    const connId = getDefined(event.requestContext.connectionId);
    const qs = getDefined(event.queryStringParameters);
    const docId = docIdFromPath(qs.doc || '');
    if (!docId) {
      throw Boom.notAcceptable('no doc id');
    }
    const resources = await notebooks.getResourceIds(docId);
    const protocol = qs.protocol ? Number(qs.protocol) : 1;
    if (Number.isNaN(protocol)) {
      // sync protocol
      await handleSyncConnect({
        connId,
        resources,
        auth: authResult,
        protocol,
        qs,
      });
    } else if (qs.protocol?.startsWith('agent-chat')) {
      await handleAgentConnect({
        connId,
        resources,
        auth: authResult,
        protocol: qs.protocol,
      });
    } else {
      throw notAcceptable(`Unknown protocol ${qs.protocol}`);
    }

    const wsProtocol =
      event.headers['sec-websocket-protocol'] ||
      event.headers['Sec-WebSocket-Protocol'];

    return {
      statusCode: 200,
      headers: wsProtocol
        ? {
            'Sec-WebSocket-Protocol': getDefined(wsProtocol),
          }
        : undefined,
    };
  } catch (err) {
    const e = boomify(err as Error);
    if (e.isServer) {
      console.error('Error on connect:', e);
      console.error('headers:', event.headers);
    }
    return {
      statusCode: e.output.statusCode,
    };
  }
};

export const handler: APIGatewayProxyHandlerV2 = trace(handle);
