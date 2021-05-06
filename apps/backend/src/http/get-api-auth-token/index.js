'use strict';

const auth = require('@architect/shared/auth');
const NextAuthJWT = require('next-auth/jwt');
const handle = require('@architect/shared/handle');

exports.handler = handle(async (event) => {
  const { token, user } = await auth(event, { NextAuthJWT });

  if (user) {
    return token;
  } else {
    return {
      statusCode: 403,
    };
  }
});
