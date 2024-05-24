import { ws } from '@architect/functions';
import type { ResponseMessage } from './validators';

export const send = (connId: string, message: ResponseMessage) => {
  ws.send({ id: connId, payload: JSON.stringify(message) });
};
