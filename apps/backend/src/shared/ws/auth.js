'use strict'

const arc = require('@architect/functions')
const { decode: decodeJWT } = require('next-auth/jwt')
const { parse: parseCookie} = require('simple-cookie')
const jwtConf = require('../auth/jwt')

const TOKEN_COOKIE_NAME = 'next-auth.session-token'

async function auth (event) {
  const cookies = parseCookies(event.headers.Cookie)
  const token = cookies[TOKEN_COOKIE_NAME]
  let user = null
  if (token) {
    try {
      const decoded = await decodeJWT({
        ...jwtConf,
        token
      })
      if (decoded.accessToken) {
        const tables = await arc.tables()
        user = await tables.users.get({ id: decoded.accessToken })
      }
    } catch (err) {
      console.error(err.message)
      // do nothing
    }
  }

  return user
}


function parseCookies(allCookies = '') {
  const cookies = allCookies.split(';').map((s) => s.trim());
  return cookies.reduce((cookies, cookie) => {
    const { name, value } = parseCookie(cookie)
    cookies[name] = value
    return cookies
  }, {})
}

module.exports = auth
