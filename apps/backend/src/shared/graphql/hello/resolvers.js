'use strict';

const resolvers = {
  // Query: {
  //   hello() {
  //     return 'Hello World!';
  //   },
  // },

  Subscription: {
    hello: {
      subscribe() {
        return {
          async *[Symbol.asyncIterator]() {
            yield 'Hello World!';
          },
        };
      },
      resolve() {
        console.log('RESOLVE');
        return 'Hello World!';
      },
    },
  },
};

module.exports = resolvers;
