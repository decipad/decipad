import { resource } from '@decipad/backend-resources';
import { CommentRecord } from '@decipad/backendtypes';
import { Resolvers, Comment } from '@decipad/graphqlserver-types';
import tables from '@decipad/tables';

const resolvers: Resolvers = {
  Query: {
    getCommentsByPadId: async (_, { padId }, context) => {
      const data = await tables();
      const query = {
        // IndexName: 'bySection',
        KeyConditionExpression: 'pad_id = :pad_id',
        ExpressionAttributeValues: {
          ':pad_id': padId,
        },
      };
      const { Items } = await data.comments.query(query);
      const comments = Items.map((comment) => {
        return comment;
      });
      return comments;
    },
  },
  Mutation: {},
};

export default resolvers;
