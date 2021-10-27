import { ws } from '@architect/functions';

export async function send(connId: string, payload: Uint8Array): Promise<void> {
  ws.send({ id: connId, payload });
}
