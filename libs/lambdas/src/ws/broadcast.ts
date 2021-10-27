import { ws } from '@architect/functions';
import tables from '@decipad/services/tables';

export async function broadcast(
  from: string,
  name: string,
  message: Uint8Array
): Promise<void> {
  const data = await tables();
  const conns = await data.connections.query({
    IndexName: 'byRoom',
    KeyConditionExpression: 'room = :room',
    ExpressionAttributeValues: {
      ':room': name,
    },
  });

  await Promise.all(
    conns.Items.filter((conn) => conn.id !== from).map((conn) => {
      console.log('broadcasting to ', conn.id);
      return ws.send({
        id: conn.id,
        payload: message,
      });
    })
  );
}
