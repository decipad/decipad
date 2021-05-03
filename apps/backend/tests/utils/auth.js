'use strict';

let NextAuthJWT = require('next-auth/jwt');
if (typeof NextAuthJWT.encode !== 'function') {
  NextAuthJWT = NextAuthJWT.default;
}

const jwtConf = require('../../src/shared/auth/jwt')({ NextAuthJWT });

async function auth() {
  const { encode: encodeJWT } = NextAuthJWT;

  const token = {
    accessToken: 'test user id 1',
  };

  const encodedToken = await encodeJWT({
    token,
    secret: process.env.JWT_SECRET,
    signingKey: process.env.JWT_SIGNING_PRIVATE_KEY,
  });

  return { token: encodedToken };
}

module.exports = auth;
