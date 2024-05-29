import { ws } from '@architect/functions';
import { ResponseMessage } from '@decipad/backendtypes';

export const send = (connId: string, message: ResponseMessage) => {
  ws.send({ id: connId, payload: message });
};
