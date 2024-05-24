import type { ConnectionRecord } from '@decipad/backendtypes';
import type { Scenario as _Scenario } from '@decipad/graphqlserver-types';
import tables from '@decipad/tables';
import { RequestMessage } from './validators';
import { nanoid } from 'nanoid';
import { resourceFromRoomName } from './roomName';
import { ws } from '@architect/functions';

type SyncConnectionRecord = ConnectionRecord & {
  protocol: number;
};

const isSyncConnectionRecord = (
  conn: ConnectionRecord
): conn is SyncConnectionRecord =>
  typeof conn.protocol === 'string' &&
  conn.protocol?.startsWith('sync-scenarios');

const _onMessaage = async (conn: ConnectionRecord, message: Message) => {
  if (!conn.room) {
    throw new Error('No room');
  }

  if (!conn.user_id) {
    throw new Error('No user');
  }
  switch (message.type) {
    case 'create_scenario': {
    }
  }
  const scenario: _Scenario = {
    id: nanoid(),
    name: 'New Scenario',
    pad_id: resourceFromRoomName(conn.room).id,
    user_id: conn.user_id,
  };
  console.log('CREATING THIS SCENARIO');
  console.log(scenario);

  const data = await tables();
  // create the scenario
  data.scenarios.put(scenario);

  // broadcast the scenario
  const conns = (
    await data.connections.query({
      IndexName: 'byRoom',
      KeyConditionExpression: 'room = :room',
      ExpressionAttributeValues: {
        ':room': conn.room,
      },
    })
  ).Items;

  const filteredConns = conns.filter(isSyncConnectionRecord);
  console.log('conns', conns);
  console.log('filteredConns', filteredConns);

  filteredConns.forEach((conn) => {
    ws.send({
      id: conn.id,
      payload: JSON.stringify(scenario),
    });
  });
};

export const onMessage = async (
  conn: ConnectionRecord,
  _message: unknown
  // isBase64Encoded: boolean
) => {
  // eslint-disable-next-line no-console
  console.log('backend scenarios sync message', _message);

  if (typeof _message !== 'string') {
    throw new Error('Invalid message');
  }
  // get the notebook ID from the room
  const message = RequestMessage.parse(JSON.parse(_message));
  return await _onMessaage(conn, message);
};
