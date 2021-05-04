'use strict';

const arc = require('@architect/functions');
const { nanoid } = require('nanoid');
const { UserInputError } = require('apollo-server-lambda');
const { check: checkAuthorized, requireUser } = require('./authorization');
const sendEmail = require('../email/send-email');

const resolvers = {
  Query: {
    me(parent, args, context /*, info*/) {
      return context.user;
    },
    async teams(parent, args, context) {
      const user = requireUser(context);
      const data = await arc.tables();
      const teamUsers = await data.teamusers.query({
        IndexName: 'user_id-index',
        KeyConditionExpression: 'user_id = :user_id',
        ExpressionAttributeValues: {
          ':user_id': user.id,
        },
      });

      const teams = [];
      for (const teamUser of teamUsers.Items) {
        const team = await data.teams.get({ id: teamUser.team_id });
        if (team) {
          teams.push(team);
        }
      }

      return teams;
    },
  },
  Mutation: {
    async createTeam(_, args, context) {
      const user = requireUser(context);

      const inputTeam = args.team;

      const newTeam = {
        id: nanoid(),
        name: inputTeam.name,
      };
      const data = await arc.tables();

      await data.teams.put(newTeam);

      const teamResource = `/teams/${newTeam.id}`;
      const newTeamPermission = {
        id: `/users/${context.user.id}${teamResource}`,
        resource: teamResource,
        user_id: user.id,
        type: 'ADMIN',
      };

      await data.permissions.put(newTeamPermission);

      const newTeamUser = {
        id: nanoid(),
        user_id: user.id,
        team_id: newTeam.id,
      };

      await data.teamusers.put(newTeamUser);

      return newTeam;
    },

    async inviteUserToTeam(_, args, context) {
      const sessionUser = await checkAuthorized(
        `/teams/${args.teamId}`,
        context,
        'ADMIN'
      );
      const data = await arc.tables();
      const team = await data.teams.get({ id: args.teamId });
      if (!team) {
        throw new UserInputError(`Team with id ${args.teamId} not found`);
      }

      const user = await data.users.get({ id: args.userId });
      if (!user) {
        throw new UserInputError(`User with id ${args.userId} not found`);
      }

      console.log('USER:', user);

      if (!user.email) {
        throw new Error('Invited user does not have email address');
      }

      const newInvite = {
        id: nanoid(),
        team_id: team.id,
        user_id: user.id,
        permission: args.permission,
        invited_by_user_id: sessionUser.id,
        expires_at:
          Math.round(Date.now() / 1000) +
          Number(process.env.DECI_INVITE_EXPIRATION_SECONDS),
      };

      await data.teaminvites.put(newInvite);

      const inviteAcceptLink = `${process.env.DECI_APP_URL_BASE}/api/invite/${newInvite.id}/accept`;

      const inviteEmailBody = `Dear ${user.name},

${sessionUser.name} has invited you to join the team ${team.name}.

You can accept it by clicking on the following link:

${inviteAcceptLink}

If you don't want to accept this invitation you can safely ignore this email.

Sincerely,

The Deci team.
`;

      await sendEmail({
        to: user.email,
        body: inviteEmailBody,
        subject: `${sessionUser.name} invites you to team ${team.name}`,
      });

      return true;
    },
  },
  Team: {
    async users(team, args, context) {
      await checkAuthorized(`/teams/${team.id}`, context, 'READ');

      const data = await arc.tables();

      const teamUsers = (
        await data.teamusers.query({
          IndexName: 'team_id-index',
          KeyConditionExpression: 'team_id = :team_id',
          ExpressionAttributeValues: {
            ':team_id': team.id,
          },
        })
      ).Items;

      const users = [];
      for (let teamUser of teamUsers) {
        const user = await data.users.get({ id: teamUser.user_id });
        if (user) {
          users.push(user);
        }
      }

      return users;
    },
  },
};

module.exports = resolvers;
