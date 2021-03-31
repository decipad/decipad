'use strict'

const arc = require('@architect/functions')
const NextAuth = require('next-auth').default
const Providers = require('next-auth/providers')
const { nanoid } = require('nanoid')
const adaptReqRes = require('./adapt-req-res')

module.exports = function createAuthHandler(tables) {
  const providers = [
    Providers.GitHub({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET
    })
  ]

  const callbacks = {}

  callbacks.signIn = async function signIn(user, account, metadata) {
    if (account.provider === 'github' && metadata && metadata.id) {
      const githubUser = {
        id: metadata.id,
        login: metadata.login,
        name: metadata.name,
        avatar: user.image
      }

      console.log({githubUser})

      let existingUser
      const tables = await arc.tables()
      const userKeyId = `${account.provider}:${githubUser.id}`
      const userKey = await tables.userkeys.get({ id: userKeyId })

      if (!userKey) {
        const newUser = {
          id: nanoid(),
          name: githubUser.name,
          avatar: githubUser.avatar,
          last_login: Date.now()
        }
        await tables.users.put(newUser)

        const newUserKey = {
          id: userKeyId,
          user_id: newUser.id
        }

        await tables.userkeys.put(newUserKey)

        const newUserProfile = {
          user_id: newUser.id,
          github_login: githubUser.login,
        }

        await tables.userprofiles.put

        existingUser = newUser
      } else {
        console.log('HAS USER key', userKey)
        try {
          existingUser = await tables.users.get({ id: userKey.user_id })
        } catch (err) {
          console.log(err)
          throw err
        }

      }
      if (!existingUser) {
        return false
      }

      console.log('USER on sign in:', user)

      user.accessToken = existingUser.id
      return true
    }

    return false;
  }

  callbacks.jwt = async function jwt(token, user) {
    console.log('token:', { token, user })
    if (user) {
      token = { accessToken: user.id }
    }

    return token
  }

  callbacks.session = async function session(session, token) {
    session.accessToken = token.accessToken
    console.log('SESSION:', session, token)
    return session
  }

  const options = {
    providers,
    callbacks
  }

  const nextAuth = NextAuth(options)

  return adaptReqRes(nextAuth)
}

