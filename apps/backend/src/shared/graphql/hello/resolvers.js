'use strict';

const { requireUser } = require('../authorization');

const resolvers = {
  Subscription: {
    hello: {
      subscribe(_, __, context) {
        requireUser(context);
        return {
          async *[Symbol.asyncIterator]() {
            yield 'Hello World!';
          },
        };
      },
      resolve(_, __, context) {
        requireUser(context);
        return 'Hello World!';
      },
    },
  },
};

module.exports = resolvers;
