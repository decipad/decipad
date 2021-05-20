const handle = require('@architect/shared/handle');
const NextAuthJWT = require('next-auth/jwt');
const tables = require('@architect/shared/tables');
const auth = require('@architect/shared/auth');

exports.handler = handle(async (event) => {
  const id = event.pathParameters.id;

  const { user } = await auth(event, { NextAuthJWT });

  if (!user) {
    return {
      status: 403,
      body: 'Forbidden',
    };
  }

  const data = await tables();
  let doc = await data.syncdoc.get({ id });
  if (!doc) {
    return null;
  }
  return doc.latest;
});
