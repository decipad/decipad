let NextAuth = require('next-auth')
const Auth = require('@architect/shared/auth')

if (typeof NextAuth !== 'function') {
  NextAuth = NextAuth.default
}

const auth = Auth({ NextAuth })

exports.handler = async (req) => {
  return auth(req)
}