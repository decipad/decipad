import { Resolvers } from '../generated/graphql-types';

const resolvers: Resolvers = {
  Pageable: {
    // eslint-disable-next-line no-underscore-dangle
    __resolveType(obj) {
      // TODO: fix this
      return obj.gqlType;
    },
  },
};

export default resolvers;
