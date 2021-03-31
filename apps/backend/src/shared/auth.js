'use strict'

const { parse: qsParse } = require('querystring')
const NextAuth = require('next-auth').default
const Providers = require('next-auth/providers')
const { parse: parseCookie} = require('simple-cookie')

module.exports = function createAuthHandler() {
  const providers = [
    Providers.GitHub({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET
    })
  ]

  const callbacks = {}

  callbacks.signIn = async function signIn(user, account, metadata) {
    if (account.provider === 'github') {
      const githubUser = {
        id: metadata.id,
        login: metadata.login,
        name: metadata.name,
        avatar: user.image
      }

      user.accessToken = await getTokenFromYourAPIServer('github', githubUser)
      return true
    }

    return false;
  }

  callbacks.jwt = async function jwt(token, user) {
    if (user) {
      token = { accessToken: user.accessToken }
    }

    return token
  }

  callbacks.session = async function session(session, token) {
    session.accessToken = token.accessToken
    return session
  }

  const options = {
    providers,
    callbacks
  }

  const nextAuth = NextAuth(options)

  return adaptReqRes(nextAuth)
}

function adaptReqRes(handle) {
  return async function respondWithAuth(req) {
    return new Promise((resolve, reject) => {
      const { method, path } = req.requestContext.http
      const url = req.rawPath
      const pathParts = path.split('/')
      let action = pathParts[pathParts.length - 1]
      const provider = req.pathParameters && req.pathParameters.provider
      if (provider === action) {
        action = pathParts[pathParts.length - 2]
      }

      const nextauth = [action]
      if (provider) {
        nextauth.push(provider)
      }

      const query = { nextauth, ...req.queryStringParameters }

      let body = req.body
      if (req.isBase64Encoded) {
        body = base64Decode(req.body)
      }

      if (body && req.headers['content-type'] === 'application/x-www-form-urlencoded') {
        body = urlDecode(body)
      }

      if (!body) {
        body = {}
      }

      const newReq = {
        cookies: parseCookies(req.cookies),
        body,
        method,
        url,
        query
      }

      let statusCode = 200
      const headers = {}
      const newRes = {
        end: (buf) => {
          reply(buf)
        },
        json: (json) => {
          reply(json)
        },
        send: (buf) => {
          reply(buf)
        },
        setHeader: (key, value) => {
          if (Array.isArray(value)) {
            for (const val of value) {
              newRes.setHeader(key, val)
            }
            return
          }
          key = key.toLowerCase()
          const existingValue = headers[key]
          if (key === 'set-cookie' && existingValue) {
            headers[key] = existingValue + ',' + value
          } else {
            headers[key] = value
          }
        },
        getHeader: (key) => {
          return headers[key.toLowerCase()]
        },
        status: (code) => {
          statusCode = code
          return newRes
        },
        redirect: (url) => {
          headers['Location'] = url
          statusCode = 302
          reply()
        }
      }
      handle(newReq, newRes)

      function reply(body) {
        if (typeof body === 'object') {
          body = JSON.stringify(body)
          if (!headers['content-type']) {
            headers['content-type'] = 'application/json; charset=utf-8'
          }
        }
        const response = {
          statusCode,
          headers,
          body
        }

        resolve(response)
      }
    })

  }
}

function parseCookies(cookies = []) {
  return cookies.reduce((cookies, cookie) => {
    const { name, value } = parseCookie(cookie)
    cookies[name] = decodeURIComponent(value)
    return cookies
  }, {})
}

function base64Decode(str) {
  const ret = Buffer.from(str, 'base64').toString()
  return ret
}

function urlDecode(str) {
  return qsParse(str)
}