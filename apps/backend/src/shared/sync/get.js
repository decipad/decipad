const arc = require('@architect/functions');
const auth = require('../auth');

module.exports = async function get(id, { NextAuthJWT }) {
  const { user } = await auth(event, { NextAuthJWT });

  if (!user) {
    return {
      status: 403,
      body: 'Forbidden',
    };
  }

  const tables = await arc.tables();
  let doc = await tables.syncdoc.get({ id });
  if (!doc) {
    return null;
  }
  return doc.latest;
};
