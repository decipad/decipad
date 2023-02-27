import { onDisconnect } from '@decipad/sync-connection-lambdas';
import { trace } from '@decipad/backend-trace';
import EventEmitter from 'events';
import { EventType } from '../../types';

EventEmitter.defaultMaxListeners = 1000;

export const handler = trace(async function ws(event: EventType) {
  console.log('WS DISCONNECT');
  const connId = event.requestContext.connectionId;
  return onDisconnect(connId);
});
