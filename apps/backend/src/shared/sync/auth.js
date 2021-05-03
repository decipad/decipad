const arc = require('@architect/functions');
const jwtConf = require('../auth/jwt');
const { parse: parseCookie } = require('simple-cookie');

const TOKEN_COOKIE_NAMES = [
  'next-auth.session-token',
  '__Secure-next-auth.session-token',
];

async function auth(event, { NextAuthJWT }) {
  const token = getSessionToken(event);
  let user = null;
  if (token) {
    const { decode: decodeJWT } = NextAuthJWT;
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

  return { user, token };
}

function getSessionToken(event) {
  const cookies = parseCookies(event.cookies);
  return cookies[TOKEN_COOKIE_NAMES[0]] || cookies[TOKEN_COOKIE_NAMES[1]];
}

function parseCookies(cookies = []) {
  return cookies.reduce((cookies, cookie) => {
    const { name, value } = parseCookie(cookie);
    cookies[name] = value;
    return cookies;
  }, {});
}

module.exports = auth;
