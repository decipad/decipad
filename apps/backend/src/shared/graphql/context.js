'use strict';

const auth = require('../auth');

const context = () => async ({ context }) => {
  const { user } = await auth(context.event);
  context.user = user;
  return context;
};

module.exports = context;
