'use strict'

const arc = require('@architect/functions')
let jwt = require('next-auth/jwt')
if (typeof jwt.decode !== 'function') {
  jwt = jwt.default
}
const { decode: decodeJWT } = jwt
const { parse: parseCookie} = require('simple-cookie')
const jwtConf = require('../auth/jwt')

async function auth (event) {
  const token = event.headers['sec-websocket-protocol'] || event.headers['Sec-WebSocket-Protocol']
  let user = null
  if (token) {
    console.log('token:', token)
    try {
      const decoded = await decodeJWT({
        ...jwtConf,
        token
      })
      console.log('decoded:', decoded)
      if (decoded.accessToken) {
        const tables = await arc.tables()
        user = await tables.users.get({ id: decoded.accessToken })
      }
    } catch (err) {
      console.error(err.message)
      // do nothing
    }
  }
  console.log('user:', user)

  return { user, token }
}

module.exports = auth
