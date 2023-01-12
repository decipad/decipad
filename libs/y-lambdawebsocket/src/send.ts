import { ws } from '@architect/functions';

const MAX_RESP_BYTE_LENGTH = 32_000;

const slice = (message: Uint8Array): Uint8Array[] => {
  if (message.byteLength > MAX_RESP_BYTE_LENGTH) {
    const first = message.slice(0, MAX_RESP_BYTE_LENGTH);
    const rest = slice(message.slice(MAX_RESP_BYTE_LENGTH));
    return [first, ...rest];
  }
  return [message];
};

export const send = async (
  connId: string,
  message: Uint8Array
): Promise<void> => {
  const messageSlices = slice(message);
  for (const messageSlice of messageSlices) {
    const payload = Buffer.from(messageSlice).toString('base64');
    // eslint-disable-next-line no-await-in-loop
    await ws.send({ id: connId, payload });
  }
};
