import { CommentRecord } from '@decipad/backendtypes';
import { Resolvers } from '@decipad/graphqlserver-types';
import tables from '@decipad/tables';
import { nanoid } from 'nanoid';

const resolvers: Resolvers = {
  Query: {
    getCommentsByPadId: async (_, { padId }, context) => {
      if (context.user?.id) {
      }
      const data = await tables();

      const query = {
        IndexName: 'byPadId',
        KeyConditionExpression: 'pad_id = :padId',
        ExpressionAttributeValues: {
          ':padId': padId,
        },
      };
      const res = await data.comments.query(query);

      const usersIds = res.Items.map((item) => item.user_id);
      const users = await data.users.batchGet(usersIds);

      const comments = res.Items.map((comment) => {
        const user = users.find((user) => user.id === comment.user_id);

        return user
          ? {
              ...comment,
              user: {
                id: user.id,
                username: user.name,
                avatar: user.image || undefined,
              },
            }
          : comment;
      });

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
