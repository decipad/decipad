import { createHash } from 'crypto';
import { NextAuthOptions, User } from 'next-auth';
import { UserInput, VerificationRequestRecord } from '@decipad/backendtypes';
import tables from '@decipad/tables';
import { create as createUser2 } from '@decipad/services/users';
import timestamp from '../common/timestamp';

// Next-Auth does not expose some types
// So we have to help here.
type AdapterOptions = {
  secret: string;
  baseUrl: string;
};

type SendVerificationRequest = (params: {
  identifier: string;
  url: string;
  baseUrl: string;
  token: string;
  provider: EmailConfig;
}) => Promise<void>;

type EmailConfig = {
  sendVerificationRequest: SendVerificationRequest;
};

type Adapter = NonNullable<NextAuthOptions['adapter']>;
type AdapterUser = User & { id: string; emailVerified: boolean };

export const adapter = (options: AdapterOptions): Adapter => {
  const { secret, ...appOptions } = options;

  function hashToken(token: string): string {
    return createHash('sha256').update(`${token}${secret}`).digest('hex');
  }

  return {
    async createUser(profile: Omit<User, 'id'>): Promise<AdapterUser> {
      console.log('createUser', profile);
      const name = profile.name || 'unknown';
      return (await createUser2({ ...profile, name } as UserInput))
        .user as unknown as AdapterUser;
    },

    async getUser(id: string): Promise<User | undefined> {
      console.log('getUser', id);
      const data = await tables();
      return (await data.users.get({ id })) as User | undefined;
    },

    async getUserByEmail(email: string): Promise<User | null> {
      console.log('getUserByEmail', email);
      const data = await tables();
      const key = await data.userkeys.get({ id: `email:${email}` });
      let user;
      if (key) {
        user = await data.users.get({ id: key.user_id });
      }

      return (user as User) || null;
    },

    async getUserByAccount(
      providerId: string,
      providerAccountId: string
    ): Promise<User | undefined> {
      console.log('getUserByAccount', providerId, providerAccountId);
      const data = await tables();
      const userkey = await data.userkeys.get({
        id: `${providerId}:${providerAccountId}`,
      });
      let user;
      if (userkey) {
        user = await data.users.get({ id: userkey.user_id });
      }

      return user as undefined | User;
    },

    async updateUser(user: User & { emailVerified?: Date }) {
      console.log('updateUser', user);
      const data = await tables();
      if (user.emailVerified) {
        const verifiedAt = new Date(user.emailVerified);
        const userkey = await data.userkeys.get({
          id: `email:${user.email}`,
        });

        if (userkey) {
          userkey.validated_at = verifiedAt.getTime();

          await data.userkeys.put(userkey);
        }
      }

      const previousUser = data.users.get({ id: user.id });
      const newUser = Object.assign(previousUser, user) as User;
      const name = user.name || 'unknown';
      await data.users.put({ ...user, name });
      return newUser;
    },

    async deleteUser() {
      return null;
    },

    async linkAccount(account) {
      // already linked, you don't have to do a thing
      console.log('linkAccount', account);
    },

    async unlinkAccount(account) {
      console.log('unlinkAccount', account);
    },

    /* Only for username / password */

    async getUserByCredentials(credentials: any) {
      console.log('getUserByCredentials', credentials);
      return null;
    },

    /* for when not using JWTs */

    async createSession(session: any) {
      console.log('createSession', session);
      return session;
    },

    async getSession() {
      return null;
    },

    async getSessionAndUser(sessionToken: string) {
      console.log('getSessionAndUser', sessionToken);
      return null;
    },

    async updateSession(session: any) {
      console.log('updateSession', { session });
      return null;
    },

    async deleteSession(sessionToken: string) {
      console.log('deleteSession', sessionToken);
      return null;
    },

    /* e-mail / passwordless verification request  */

    async createVerificationRequest(
      identifier: string,
      url: string,
      token: string,
      secret2: string,
      provider: EmailConfig
    ) {
      const data = await tables();
      const hashedToken = hashToken(token);

      const newVerificationRequest = {
        id: hashToken(`${identifier}:${hashedToken}:${secret2}`),
        identifier,
        token: hashedToken,
        expires:
          timestamp() +
          Number(process.env.DECI_VERIFICATION_EXPIRES_SECONDS || 86400),
      };

      await data.verificationrequests.put(newVerificationRequest);

      await provider.sendVerificationRequest({
        identifier,
        url,
        token,
        baseUrl: appOptions.baseUrl,
        provider,
      });
    },

    async getVerificationRequest(
      identifier: string,
      token: string,
      secret2: string
    ): Promise<VerificationRequestRecord | undefined> {
      const data = await tables();
      const hashedToken = hashToken(token);
      const id = hashToken(`${identifier}:${hashedToken}:${secret2}`);
      return data.verificationrequests.get({ id });
    },

    async deleteVerificationRequest(
      identifier: string,
      token: string,
      secret2: string
    ) {
      const data = await tables();
      const hashedToken = hashToken(token);
      const id = hashToken(`${identifier}:${hashedToken}:${secret2}`);
      await data.verificationrequests.delete({ id });
    },
  };
};
