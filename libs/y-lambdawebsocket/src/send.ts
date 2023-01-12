import { ws } from '@architect/functions';

const MAX_RESP_BYTE_LENGTH = Math.round(128_000_000 * 0.5); // max payload minus the overhead

export const send = async (
  connId: string,
  message: Uint8Array
): Promise<void> => {
  const messageSlices = slice(message);
  for (const messageSlice of messageSlices) {
    const payload = Buffer.from(messageSlice);
    // eslint-disable-next-line no-await-in-loop
    await ws.send({ id: connId, payload });
  }
};
