import {
  ConnectionRecord,
  RequestMessage,
  SuggestionRecord,
} from '@decipad/backendtypes';
import type { Scenario as _Scenario } from '@decipad/graphqlserver-types';
import tables from '@decipad/tables';
import { nanoid } from 'nanoid';
import { resourceFromRoomName } from './roomName';
import { send } from './send';

type SyncConnectionRecord = ConnectionRecord & {
  protocol: number;
};

const isSyncConnectionRecord = (
  conn: ConnectionRecord
): conn is SyncConnectionRecord =>
  typeof conn.protocol === 'string' &&
  conn.protocol?.startsWith('sync-scenarios');

// eslint-disable-next-line no-underscore-dangle
const _onMessaage = async (conn: ConnectionRecord, message: RequestMessage) => {
  if (!conn.room) {
    throw new Error('No room');
  }

  if (!conn.user_id) {
    throw new Error('No user');
  }

  const data = await tables();

  switch (message.type) {
    case 'create_scenario': {
      const scenario: _Scenario = {
        id: nanoid(),
        name: 'New Scenario',
        pad_id: resourceFromRoomName(conn.room).id,
        user_id: conn.user_id,
      };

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

      filteredConns.forEach(({ id }) => {
        send(id, {
          type: 'upsert_scenario',
          selfCreatedScenario: id === conn.id,
          payload: [scenario],
        });
      });
      break;
    }
    case 'delete_scenario': {
      data.scenarios.delete({ id: message.payload });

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
      filteredConns.forEach(({ id }) => {
        send(id, {
          type: 'delete_scenario',
          payload: message.payload,
        });
      });
      break;
    }
    case 'create_suggestion': {
      const suggestion: SuggestionRecord = {
        id: nanoid(),
        value: message.payload.value,
        block_id: message.payload.blockId,
        scenario_id: message.payload.scenarioId,
        user_id: conn.user_id,
        date_created: Date.now(),
      };
      data.suggestions.put(suggestion);

      // Now broadcast it to everyone!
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

      filteredConns.forEach(({ id }) => {
        send(id, {
          type: 'create_suggestion',
          selfCreatedScenario: id === conn.id,
          payload: [
            {
              id: suggestion.id,
              value: suggestion.value,
              blockId: suggestion.block_id,
              scenarioId: suggestion.scenario_id,
              userId: suggestion.user_id,
              dateCreated: suggestion.date_created,
            },
          ],
        });
      });

      break;
    }
  }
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
