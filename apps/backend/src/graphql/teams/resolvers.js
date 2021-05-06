'use strict';

const arc = require('@architect/functions');
const { nanoid } = require('nanoid');
const { UserInputError } = require('apollo-server-lambda');
const { check: checkAuthorized, requireUser } = require('../authorization');

const inAutomatedTests = !!process.env.JEST_WORKER_ID;
const inTesting = process.env.ARC_ENV === 'testing';

const resolvers = {
  Query: {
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
        permission: 'ADMIN',
      };

      await data.teamusers.put(newTeamUser);

      return newTeam;
    },

    async inviteUserToTeam(_, { teamId, userId, permission }, context) {
      const sessionUser = await checkAuthorized(
        `/teams/${teamId}`,
        context,
        'WRITE'
      );
      const data = await arc.tables();
      const team = await data.teams.get({ id: teamId });
      if (!team) {
        throw new UserInputError(`Team with id ${teamId} not found`);
      }

      const user = await data.users.get({ id: userId });
      if (!user) {
        throw new UserInputError(`User with id ${userId} not found`);
      }

      if (!user.email) {
        throw new Error('Invited user does not have email address');
      }

      const newInvite = {
        id: nanoid(),
        team_id: team.id,
        user_id: user.id,
        permission,
        invited_by_user_id: sessionUser.id,
        expires_at:
          Math.round(Date.now() / 1000) +
          Number(process.env.DECI_INVITE_EXPIRATION_SECONDS),
      };

      await data.teaminvites.put(newInvite);

      const inviteAcceptLink = `${
        inTesting
          ? `http://localhost:${process.env.DECI_PORT || process.env.PORT}`
          : process.env.DECI_APP_URL_BASE
      }/api/teaminvites/${newInvite.id}/accept`;

      if (!inAutomatedTests) {
        await arc.queues.publish({
          name: 'sendemail',
          payload: {
            template: 'team-invite',
            from: sessionUser,
            to: user,
            team,
            inviteAcceptLink: inviteAcceptLink,
          },
        });
      }

      if (inTesting) {
        return inviteAcceptLink;
      }
    },

    async removeUserFromTeam(_, { teamId, userId }, context) {
      await checkAuthorized(`/teams/${teamId}`, context, 'WRITE');

      const data = await arc.tables();
      const id = `${teamId}:${userId}`;
      await data.teamusers.delete({ id });
    },

    async removeSelfFromTeam(_, { teamId }, context) {
      const sessionUser = await checkAuthorized(
        `/teams/${teamId}`,
        context,
        'READ'
      );

      const data = await arc.tables();

      const adminTeamUsers = (
        await data.teamusers.query({
          IndexName: 'team_id-index',
          KeyConditionExpression: 'team_id = :team_id',
          ExpressionAttributeValues: {
            ':team_id': teamId,
          },
        })
      ).Items.filter((teamUser) => teamUser.permission === 'ADMIN');

      if (
        adminTeamUsers.length === 1 &&
        sessionUser.id === adminTeamUsers[0].user_id
      ) {
        throw new UserInputError('Cannot remove unique admin user');
      }

      const teamUserId = `${teamId}:${sessionUser.id}`;
      await data.teamusers.delete({ id: teamUserId });

      const permissionId = `/users/${sessionUser.id}/teams/${teamId}`;
      await data.permissions.delete({ id: permissionId });
    },

    async removeTeam(_, { teamId }, context) {
      await checkAuthorized(`/teams/${teamId}`, context, 'ADMIN');

      const data = await arc.tables();

      const teamUsers = (
        await data.teamusers.query({
          IndexName: 'team_id-index',
          KeyConditionExpression: 'team_id = :team_id',
          ExpressionAttributeValues: {
            ':team_id': teamId,
          },
        })
      ).Items;

      for (const teamUser of teamUsers) {
        await data.teamusers.delete({ id: teamUser.id });
        const permissionId = `/users/${teamUser.user_id}/teams/${teamId}`;
        await data.permissions.delete({ id: permissionId });
      }

      await data.teams.delete({ id: teamId });
    },
  },
  Team: {
    async teamUsers(team, args, context) {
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

      return teamUsers;
    },
  },
  TeamUser: {
    async user(teamUser) {
      const data = await arc.tables();
      return await data.users.get({ id: teamUser.user_id });
    },
    async team(teamUser) {
      const data = await arc.tables();
      return await data.teams.get({ id: teamUser.team_id });
    },
  },
};

module.exports = resolvers;
