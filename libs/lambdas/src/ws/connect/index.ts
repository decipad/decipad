import {
  authenticate,
  isValidAuthResult,
} from '@decipad/services/authentication';
import { onConnect } from '@decipad/sync-connection-lambdas';
import { getDefined } from '@decipad/utils';
import { trace } from '@decipad/backend-trace';
import Boom, { boomify } from '@hapi/boom';
import EventEmitter from 'events';
import { resource } from '@decipad/backend-resources';
import { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { docIdFromPath } from '../path';
import { TWSRequestContext, TWSRequestEvent } from '../../types';

EventEmitter.defaultMaxListeners = 1000;

const notebooks = resource('notebook');

export const handler = trace<TWSRequestContext, TWSRequestEvent>(
  async (event: TWSRequestEvent): Promise<APIGatewayProxyResultV2> => {
    try {
      const authResult = (
        await authenticate(event as APIGatewayProxyEventV2)
      ).filter(isValidAuthResult);

      const connId = getDefined(event.requestContext.connectionId);
      const qs = getDefined(event.queryStringParameters);
      const docId = docIdFromPath(qs.doc || '');
      if (!docId) {
        throw Boom.notAcceptable('no doc id');
      }
      const protocol = qs.protocol ? Number(qs.protocol) : 1;
      if (Number.isNaN(protocol) || protocol < 1 || protocol > 2) {
        throw new Error(`Invalid protocol version ${protocol}`);
      }
      const resources = await notebooks.getResourceIds(docId);
      const versionName = qs.version;
      if (!versionName) {
        throw Boom.notAcceptable('no protocol version');
      }
      await onConnect({
        connId,
        resources,
        versionName,
        auth: authResult,
        protocol,
      });

      const wsProtocol =
        event.headers['sec-websocket-protocol'] ||
        event.headers['Sec-WebSocket-Protocol'];

      console.log('RETURNING 200');
      return {
        statusCode: 200,
        headers: wsProtocol
          ? {
              'Sec-WebSocket-Protocol': wsProtocol,
            }
          : {},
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
  }
);
