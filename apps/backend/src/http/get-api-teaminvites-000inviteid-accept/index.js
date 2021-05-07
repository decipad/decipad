const tables = require('@architect/shared/tables');
const NextAuthJWT = require('next-auth/jwt');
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

  const data = await tables();

  const invite = await data.teaminvites.get({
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

  await data.teamusers.put(newTeamUser);

  const newPermission = {
    id: `/users/${user.id}/teams/${invite.team_id}`,
    user_id: user.id,
    type: invite.permission,
  };

  await data.permissions.put(newPermission);

  await data.teaminvites.delete({ id: invite.id });

  return {
    statusCode: 201,
  };
});
