'use strict';

const arc = require('@architect/functions');
const { parse: parseCookie } = require('simple-cookie');
const jwtConf = require('../auth/jwt');

const TOKEN_COOKIE_NAMES = [
  'next-auth.session-token',
  '__Secure-next-auth.session-token',
];

const context = ({ NextAuthJWT }) => async ({ event, context }) => {
  const { decode: decodeJWT } = NextAuthJWT;
  const cookies = parseCookies(event.cookies);
  let token =
    cookies[TOKEN_COOKIE_NAMES[0]] ||
    cookies[TOKEN_COOKIE_NAMES[1]] ||
    event.headers.authorization ||
    event.headers.Authorization;

  if (token.startsWith('Bearer ')) {
    token = token.substring('Bearer '.length);
  }

  let user = null;
  if (token) {
    try {
      const decoded = await decodeJWT({
        ...jwtConf({ NextAuthJWT }),
        token,
      });
      if (decoded.accessToken) {
        const tables = await arc.tables();
        user = await tables.users.get({ id: decoded.accessToken });
      }
    } catch (err) {
      console.error(err.message);
      // do nothing
    }
  }

  context.user = user;

  return context;
};

function parseCookies(cookies = []) {
  return cookies.reduce((cookies, cookie) => {
    const { name, value } = parseCookie(cookie);
    cookies[name] = value;
    return cookies;
  }, {});
}

module.exports = context;
