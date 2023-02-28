import { nanoid } from 'nanoid';
import { User } from '@decipad/backendtypes';
import tables from '@decipad/tables';
import { timestamp } from '@decipad/services/utils';
import boom from '@hapi/boom';

export default {
  Mutation: {
    async createUserViaMagicLink(
      _: unknown,
      { email }: { email: string }
    ): Promise<User> {
      const data = await tables();

      const key = `email:${email}`;
      const alreadyExistingKey = await data.userkeys.get({ id: key });
      if (alreadyExistingKey) {
        throw boom.conflict('The given email address is already in use');
      }

      const newUser = {
        id: nanoid(),
        name: '',
        email,
        secret: nanoid(),
      };

      await data.users.create(newUser);

      const newKey = {
        id: key,
        user_id: newUser.id,
      };

      await data.userkeys.create(newKey);

      return newUser;
    },

    async resendRegistrationMagicLinkEmail(
      _: unknown,
      { email }: { email: string }
    ) {
      const data = await tables();

      const keyId = `email:${email}`;
      const key = await data.userkeys.get({ id: keyId });

      if (!key) {
        throw boom.notFound('User key not found');
      }
      if (key.validated_at) {
        throw boom.conflict('User key already validated');
      }

      key.validation_msg_sent_at = timestamp();

      await data.userkeys.create(key);

      return true;
    },
  },
};
