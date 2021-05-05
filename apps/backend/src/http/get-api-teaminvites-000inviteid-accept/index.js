const arc = require('@architect/functions');
const { nanoid } = require('nanoid');
let NextAuthJWT = require('next-auth/jwt');
const handle = require('@architect/shared/handle');
const auth = require('@architect/shared/auth');

exports.handler = handle(async (event) => {
  const { user } = await auth(event, { NextAuthJWT });

  if (!user) {
    return {
      statusCode: 403,
      body: 'Forbidden',
    };
  }

  const tables = await arc.tables();

  const invite = await tables.teaminvites.get({
    id: event.pathParameters.inviteid,
  });
  if (!invite) {
    return {
      statusCode: 404,
      body: 'Invite not found',
    };
  }

  if (invite.user_id !== user.id) {
    return {
      statusCode: 403,
      body: 'Forbidden',
    };
  }

  const newTeamUser = {
    id: `${invite.team_id}:${invite.user_id}`,
    team_id: invite.team_id,
    user_id: invite.user_id,
    permission: invite.permission,
  };

  await tables.teamusers.put(newTeamUser);

  const newPermission = {
    id: `/users/${user.id}/teams/${invite.team_id}`,
    user_id: user.id,
    type: invite.permission,
  };

  await tables.permissions.put(newPermission);

  await tables.teaminvites.delete({ id: invite.id });

  return {
    statusCode: 201,
  };
});
