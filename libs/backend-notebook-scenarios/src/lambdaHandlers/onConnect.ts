import type { AuthResult } from '@decipad/services/authentication';
import type { PermissionType } from '@decipad/backendtypes';
import {
  isAuthorized,
  maximumPermissionIn,
} from '@decipad/services/authorization';
import { unauthorized, notAcceptable } from '@hapi/boom';
import tables from '@decipad/tables';
import { timestamp } from '@decipad/backend-utils';
import { userFromAny } from './userFromAny';
import { resourceFromRoomName, roomNameFromResource } from './roomName';
import type { UpsertScenariosRes } from './validators';
import { send } from './send';

const CONNECTION_EXPIRATION_TIME_SECONDS = 60 * 60 * 24;

const authorizedForResource =
  (resource: string) =>
  (auth: AuthResult): Promise<PermissionType | null> => {
    return isAuthorized({
      resource,
      user: auth.user,
      secret: auth.secret,
      minimumPermissionType: 'WRITE',
    });
  };

export interface OnConnectParams {
  connId: string;
  resources: string[];
  auth: AuthResult[];
  protocol: string;
}

export const onConnect = async ({
  connId,
  resources,
  auth,
  protocol,
}: OnConnectParams) => {
  console.log('CONNECTING SYNC SCENARIOS');
  console.log('resources', JSON.stringify(resources));
  // ["/pads/HiN4sdqMd0QuP8dXYBznq","/workspaces/1koaCJHVwpDBsDq7t7Yc3"]
  if (protocol !== 'sync-scenarios-1') {
    throw notAcceptable(`Invalid protocol ${protocol}`);
  }
  const permissionTypes = (
    await Promise.all(
      resources
        .map((resource) => auth.map(authorizedForResource(resource)))
        .flat(1)
    )
  ).filter(Boolean) as PermissionType[];
  if (permissionTypes.length < 1) {
    // eslint-disable-next-line no-console
    console.debug('not authorized');
    throw unauthorized();
  }

  const data = await tables();
  const conn = {
    id: connId,
    user_id: userFromAny(auth)?.id,
    room: roomNameFromResource(resources[0], protocol),
    authorizationType: maximumPermissionIn(permissionTypes),
    protocol,
    expiresAt: timestamp() + CONNECTION_EXPIRATION_TIME_SECONDS,
  };
  await data.connections.put(conn);
  const savedConnection = await data.connections.get({ id: connId });
  console.log('savedConnection', savedConnection);
  // get scenarios form the database
  const padId = resourceFromRoomName(resources[0]).id;
  console.log('ACCORDING TO THE ROOM THE PADID IS', padId);
  let query = {
    IndexName: 'byPadId',
    KeyConditionExpression: 'pad_id = :padId',
    ExpressionAttributeValues: {
      ':padId': padId,
    },
  };

  const scenarios = (await data.scenarios.query(query)).Items;
  console.log('sending scenarios on connection', padId, scenarios);
  console.log('padId', padId);
  const res: UpsertScenariosRes = {
    type: 'upsert_scenario',
    fromSelf: false,
    payload: scenarios,
  };

  send(connId, res);
};
