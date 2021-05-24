'use strict';

const resolvers = {
  Query: {
    hello() {
      return 'Hello World!';
    },
  },
};

module.exports = resolvers;
