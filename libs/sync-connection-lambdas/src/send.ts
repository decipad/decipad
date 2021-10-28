import { ws } from '@architect/functions';

type ErrorWithCode = Error & {
  code: string;
};

export async function send(connId: string, payload: Uint8Array): Promise<void> {
  ws.send({ id: connId, payload });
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
