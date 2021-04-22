let NextAuth = require('next-auth')
if (typeof NextAuth !== 'function') {
  NextAuth = NextAuth.default
}

const Auth = require('@architect/shared/auth')
const auth = Auth({ NextAuth })

exports.handler = async (req) => {
  return auth(req)
}