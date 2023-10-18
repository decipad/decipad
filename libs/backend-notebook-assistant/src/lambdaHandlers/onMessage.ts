import { queues } from '@architect/functions';
import { ConnectionRecord } from '@decipad/backendtypes';

export const onMessage = async (conn: ConnectionRecord, message: Buffer) => {
  await queues.publish({
    name: 'chat-agent-message',
    payload: {
      connectionId: conn.id,
      room: conn.room,
      message: message.toString('utf-8'),
    },
  });
  return { statusCode: 200 };
};
