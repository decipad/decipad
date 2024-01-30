import { resource } from '@decipad/backend-resources';
import { CommentRecord } from '@decipad/backendtypes';
import { Resolvers, Comment } from '@decipad/graphqlserver-types';
import tables, { paginate } from '@decipad/tables';
import { nanoid } from 'nanoid';

const resolvers: Resolvers = {
  Query: {
    getCommentsByPadId: async (_, { padId }, context) => {
      if (context.user?.id) {
      }
      const data = await tables();
      const comments = (
        await data.comments.query({
          IndexName: 'byPadId',
          KeyConditionExpression: 'pad_id = :padId',
          ExpressionAttributeValues: {
            ':padId': padId,
          },
        })
      ).Items;
      return comments;
    },
  },
  Mutation: {
    createComment: async (
      _,
      { padId, content, blockId },
      context
    ): Promise<any> => {
      // check whether user is allowed to create a comment
      const { user } = context;
      if (!user) {
        throw new Error('User not authenticated');
      }
      const { id } = user;
      const data = await tables();
      const comment: CommentRecord = {
        id: nanoid(),
        pad_id: padId,
        content,
        block_id: blockId,
        user_id: id,
        dateCreated: new Date().getTime(),
      };
      await data.comments.put(comment);
      return comment;
    },
  },
};

export default resolvers;
