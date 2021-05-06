'use strict';

const { UserInputError } = require('apollo-server-lambda');
let NextAuthJWT = require('next-auth/jwt');
if (typeof NextAuthJWT.encode !== 'function') {
  NextAuthJWT = NextAuthJWT.default;
}
const { tokenize: tokenizeCookies } = require('simple-cookie');
const arc = require('@architect/functions');
const jwtConf = require('../../shared/auth-flow/jwt')({ NextAuthJWT });

const inTesting = process.env.ARC_ENV === 'testing';

module.exports = {
  Mutation: {
    async pretendUser(_, { userId }, { req }) {
      if (!inTesting) {
        throw new ForbiddenError('Forbidden');
      }

      const data = await arc.tables();
      const user = await data.users.get({ id: userId });

      if (!user) {
        throw new UserInputError('No such user');
      }

      const token = await generateToken(user.id);
      const options = {
        maxAge: 1000 * 60 * 60 * 24, // 1 day
      };
      context.additionalHeaders.set(
        'Set-Cookie',
        tokenizeCookies([{ name: 'next-auth.session-token', value: token }])
      );

      return true;
    },
  },
};

async function generateToken(userId) {
  return await NextAuthJWT.encode({
    ...jwtConf,
    token: { accessToken: userId },
  });
}
