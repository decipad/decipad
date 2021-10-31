import tables from '@decipad/services/tables';
import { trySend } from './send';

export async function broadcast(
  from: string,
  name: string,
  message: Uint8Array
): Promise<void> {
  const data = await tables();
  const conns = (
    await data.connections.query({
      IndexName: 'byRoom',
      KeyConditionExpression: 'room = :room',
      ExpressionAttributeValues: {
        ':room': name,
      },
    })
  ).Items;

  console.log('broadcasting to %d conns', conns.length);

  await Promise.all(
    conns
      .filter((conn) => conn.id !== from)
      .map((conn) => {
        return trySend(conn.id, message);
      })
  );
}
