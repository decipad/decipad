'use strict';

const tables = require('../../tables');
const { nanoid } = require('nanoid');
const { UserInputError } = require('apollo-server-lambda');

const resolvers = {
  Mutation: {
    async createUserViaMagicLink(_, { email }) {
      const data = await tables();

      const key = `email:${email}`;
      const alreadyExistingKey = await data.userkeys.get({ id: key });
      if (alreadyExistingKey) {
        throw new UserInputError('The given email address is already in use');
      }

      const newUser = {
        id: nanoid(),
        name: '',
      };

      await data.users.put(newUser);

      const newKey = {
        id: key,
        user_id: newUser.id,
      };

      await data.userkeys.put(newKey);

      return newUser;
    },
  },
};

module.exports = resolvers;
