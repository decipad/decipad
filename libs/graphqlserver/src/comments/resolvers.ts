import { resource } from '@decipad/backend-resources';
import { CommentRecord } from '@decipad/backendtypes';
import { Resolvers, Comment } from '@decipad/graphqlserver-types';
import tables from '@decipad/tables';

const resolvers: Resolvers = {
  Query: {
    getCommentsByPadId: async (_, { padId }, context) => {
      if (context.user?.id) {
      }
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
  Mutation: {
    // createComment: async (_, { padId, content }, context) => {
    //   const data = await tables();
    //   const comment: CommentRecord = {
    //     id: resource.generateId(),
    //     pad_id: padId,
    //     content,
    //     created_at: new Date().toISOString(),
    //   };
    //   await data.comments.put(comment);
    //   return comment;
    // },
  },
};

export default resolvers;
