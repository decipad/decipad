'use strict';

const arc = require('@architect/functions');
const { nanoid } = require('nanoid');
const { check: checkAuthorized, requireUser } = require('./authorization');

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
    async createTeam(parent, args, context) {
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
