import type { AnonUser } from '@decipad/backendtypes';
import type { Resolvers } from '@decipad/graphqlserver-types';
import tables from '@decipad/tables';
import { nanoid } from 'nanoid';
import { encode, JWTEncodeParams } from 'next-auth/jwt';
import { jwt as jwtConf } from '@decipad/services/authentication';
import { tokenize as tokenizeCookies } from 'simple-cookie';
import { anonUsers } from '@decipad/services';
import assert from 'assert';

const { create: createAnonUser } = anonUsers;

// TODO move to somewhere else, copied over from libs/graphqlserver/src/auth/resolvers.ts
async function generateToken(
  userSecret: string,
  options: Partial<JWTEncodeParams>
) {
  return encode({
    ...jwtConf,
    token: { accessToken: userSecret },
    ...options,
  });
}

const resolvers: Resolvers = {
  Mutation: {
    getOrCreateAnonUser: async (
      _,
      { padId },
      context
    ): Promise<AnonUser | undefined> => {
      console.log(
        '========================= getOrCreateAnonUser ========================='
      );
      const { user, anonUser } = context;
      console.log('user', user);
      console.log('anonUser', anonUser);
      if (user) {
        return undefined;
      }
      if (anonUser) {
        console.log('returning anonUser');
        return anonUser;
      }

      const newAnonUser = await createAnonUser({ padId });
      console.log('newAnonUser', newAnonUser);
      // TODO set secret in context?
      // code from libs/graphqlserver/src/auth/resolvers.ts
      assert(newAnonUser.secret, 'User does not have secret');
      console.log('asserted');
      const options = {
        maxAge: 1000 * 60 * 60 * 24 * 90, // 90 days
      };

      const token = await generateToken(newAnonUser.secret, options);

      context.additionalHeaders.set(
        'Set-Cookie',
        tokenizeCookies([{ name: 'next-auth.session-token', value: token }])
      );
      console.log('returning');

      return newAnonUser;
    },
  },
};

export default resolvers;
