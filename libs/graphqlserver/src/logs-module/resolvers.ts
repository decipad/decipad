import tables, { timestamp } from '@decipad/tables';
import { GraphqlContext } from '@decipad/backendtypes';
import { nanoid } from 'nanoid';
import { requireUser } from '../authorization';

const EXPIRATION_TIME_SECONDS = 15 * 24 * 60 * 60;

const resolvers = {
  Mutation: {
    async createLogs(
      _: unknown,
      input: { resource: string; content: string[] },
      context: GraphqlContext
    ) {
      const user = requireUser(context);
      const data = await tables();
      const expiresAt = timestamp() + EXPIRATION_TIME_SECONDS;
      for (const log of input.content) {
        // eslint-disable-next-line no-await-in-loop
        await data.logs.create({
          resource: input.resource,
          seq: `${Date.now()}:${nanoid()}`,
          id: nanoid(),
          user_id: user.id,
          content: log,
          expiresAt,
        });
      }
    },
  },
};

export default resolvers;
