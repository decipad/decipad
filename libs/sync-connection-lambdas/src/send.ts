import { Buffer } from 'buffer';
import { ws } from '@architect/functions';

type ErrorWithCode = Error & {
  code: string;
};

export async function send(connId: string, message: Uint8Array): Promise<void> {
  const payload = Buffer.from(message).toString('base64');
  ws.send({ id: connId, payload });
  console.log(`SENT to ${connId}: `, payload);
}

export async function trySend(
  connId: string,
  payload: Uint8Array
): Promise<void> {
  try {
    await send(connId, payload);
  } catch (err) {
    if (!(err as ErrorWithCode)?.code?.match('Gone')) {
      throw err;
    }
    // eslint-disable-next-line no-console
    console.warn(`Could not send message to ${connId}: `, err);
  }
}
