import {
  authenticate,
  isValidAuthResult,
} from '@decipad/services/authentication';
import { onConnect as onSyncConnect } from '@decipad/sync-connection-lambdas';
import { onConnect as onChatAgentConnect } from '@decipad/backend-notebook-assistant';
import { onConnect as onSyncScenariosConnect } from '@decipad/backend-notebook-scenarios';
import { getDefined } from '@decipad/utils';
import { trace } from '@decipad/backend-trace';
import Boom, { boomify, notAcceptable } from '@hapi/boom';
import type { APIGatewayProxyHandlerV2 } from 'aws-lambda';
import EventEmitter from 'events';
import { resource } from '@decipad/backend-resources';
import { docIdFromPath } from '../path';
import type { TWSRequestEvent } from '../../types';

EventEmitter.defaultMaxListeners = 1000;

const notebooks = resource('notebook');

const handle: APIGatewayProxyHandlerV2 = async (event: TWSRequestEvent) => {
  try {
    console.log('WS EVENT', event);
    const authResult = (await authenticate(event)).filter(isValidAuthResult);

    const connId = getDefined(event.requestContext.connectionId);
    const qs = getDefined(event.queryStringParameters);
    const docId = docIdFromPath(qs.doc || '');
    if (!docId) {
      throw Boom.notAcceptable('no doc id');
    }
    const resources = await notebooks.getResourceIds(docId);
    const protocol = qs.protocol ? Number(qs.protocol) : 1;
    if (!Number.isNaN(protocol)) {
      // sync protocol
      await onSyncConnect({
        connId,
        resources,
        auth: authResult,
        protocol,
        versionName: qs.version ?? '',
      });
    } else if (qs.protocol?.startsWith('agent-chat')) {
      console.debug('is agent chat');
      await onChatAgentConnect({
        connId,
        resources,
        auth: authResult,
        protocol: qs.protocol,
      });
    } else if (qs.protocol?.startsWith('sync-scenarios')) {
      console.log('syncing scenarios');
      onSyncScenariosConnect({
        connId,
        resources,
        auth: authResult,
        protocol: qs.protocol,
      });
    } else {
      console.error('Unknown protocol', qs.protocol);
      throw notAcceptable(`Unknown protocol ${qs.protocol}`);
    }

    const wsProtocol =
      event.headers['sec-websocket-protocol'] ||
      event.headers['Sec-WebSocket-Protocol'];

    const response = {
      statusCode: 200,
      headers: wsProtocol
        ? {
            'Sec-WebSocket-Protocol': getDefined(wsProtocol),
          }
        : undefined,
    };
    console.log('connect replying', response);
    return response;
  } catch (err) {
    const e = boomify(err as Error);
    console.error(e);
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
