'use strict';

const resolvers = {
  Query: {
    hello() {
      return 'Hello World!';
    },
  },

  Subscription: {
    hello: {
      subscribe() {
        console.log('HELLO SUBSCRIBE');
      },
      resolve() {
        return 'Hello World!';
      },
    },
  },
};

module.exports = resolvers;
