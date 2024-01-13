import assert from 'assert';
import tables from '@decipad/tables';
import { getDefined } from '@decipad/utils';
import { APIGatewayProxyEventV2 } from 'aws-lambda';
import { ChatCompletionMessage } from 'openai/resources';
import { resourceFromRoomName } from './roomName';
import { engageAssistant } from '../notebookAssistant/engageAssistant';
import { ws } from '@architect/functions';
import { boomify, badRequest } from '@hapi/boom';

export interface ChatAgentMessage {
  connectionId: string;
  room: string;
  message: string;
}

export const onQueueMessage = async (
  { connectionId, room, message }: ChatAgentMessage,
  event: APIGatewayProxyEventV2
) => {
  try {
    let messages: ChatCompletionMessage[];
    let forceMode: string;
    let fileIds: string[];
    try {
      const parsedMessage = JSON.parse(message);
      messages = parsedMessage.messages;
      forceMode = parsedMessage.forceMode;
      fileIds = parsedMessage.fileIds;
    } catch (err) {
      throw badRequest('invalid message');
    }
    const resource = resourceFromRoomName(room);
    // eslint-disable-next-line no-console
    console.log('resource', resource);
    assert(resource.type === 'pads');

    const data = await tables();
    const conn = await data.connections.get({ id: connectionId });
    if (!conn) {
      return;
    }
    const user = await data.users.get({
      id: getDefined(conn.user_id, 'connection with no user id'),
    });
    if (!user) {
      return;
    }

    const response = await engageAssistant({
      user,
      event,
      messages,
      fileIds,
      forceMode,
      notebookId: resource.id,
    });

    await ws.send({
      id: connectionId,
      payload: response,
    });
  } catch (err) {
    const bErr = boomify(err as Error);
    if (bErr.isBoom) {
      // eslint-disable-next-line no-console
      console.error(bErr);
    }
    await ws.send({
      id: connectionId,
      payload: bErr.output.payload,
    });
  }
};
