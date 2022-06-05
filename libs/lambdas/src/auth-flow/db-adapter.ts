import { createHash } from 'crypto';
import { User } from 'next-auth';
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

export const adapter = async (options: AdapterOptions) => {
  const { secret: secretOption, ...appOptions } = options;
  const data = await tables();

  async function createUser(
    profile: Omit<User, 'id'>
  ): Promise<User & { id: string; emailVerified: boolean }> {
    const name = profile.name || 'unknown';
    return (await createUser2({ ...profile, name } as UserInput))
      .user as unknown as User & { id: string; emailVerified: boolean };
  }

  async function getUser(id: string): Promise<User | undefined> {
    return (await data.users.get({ id })) as User;
  }

  async function getUserByEmail(email: string): Promise<User | undefined> {
    const key = await data.userkeys.get({ id: `email:${email}` });
    let user;
    if (key) {
      user = await data.users.get({ id: key.user_id });
    }

    return user as undefined | User;
  }

  async function getUserByAccount(
    providerId: string,
    providerAccountId: string
  ): Promise<User | undefined> {
    const userkey = await data.userkeys.get({
      id: `${providerId}:${providerAccountId}`,
    });
    let user;
    if (userkey) {
      user = await data.users.get({ id: userkey.user_id });
    }

    return user as undefined | User;
  }

  async function updateUser(user: User & { emailVerified?: Date }) {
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
  }

  async function deleteUser() {
    return null;
  }

  async function linkAccount(
    userId: string,
    providerId: string,
    providerType: string,
    providerAccountId: string,
    refreshToken: string,
    accessToken: string,
    accessTokenExpires: Date
  ) {
    // already linked, you don't have to do a thing
    console.log('linkAccount', {
      userId,
      providerId,
      providerType,
      providerAccountId,
      refreshToken,
      accessToken,
      accessTokenExpires,
    });
    return Promise.resolve(true);
  }

  async function unlinkAccount(
    userId: string,
    providerId: string,
    providerAccountId: string
  ) {
    console.log('unlinkAccount', { userId, providerId, providerAccountId });
    return null;
  }

  /* Only for username / password */

  async function getUserByCredentials(credentials: any) {
    console.log('getUserByCredentials', credentials);
    return null;
  }

  /* for when not using JWTs */

  async function createSession(session: any) {
    console.log('createSession', session);
    return null;
  }

  async function getSession() {
    return null;
  }

  async function getSessionAndUser(sessionToken: string) {
    console.log('getSessionAndUser', sessionToken);
    return null;
  }

  async function updateSession(session: any) {
    console.log('updateSession', { session });
    return null;
  }

  async function deleteSession(sessionToken: string) {
    console.log('deleteSession', sessionToken);
    return null;
  }

  /* e-mail / passwordless verification request  */

  async function createVerificationRequest(
    identifier: string,
    url: string,
    token: string,
    secret: string,
    provider: EmailConfig
  ) {
    const hashedToken = hashToken(token);

    const newVerificationRequest = {
      id: hashToken(`${identifier}:${hashedToken}:${secret}`),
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
  }

  async function getVerificationRequest(
    identifier: string,
    token: string,
    secret: string
  ): Promise<VerificationRequestRecord | undefined> {
    const hashedToken = hashToken(token);
    const id = hashToken(`${identifier}:${hashedToken}:${secret}`);
    return data.verificationrequests.get({ id });
  }

  async function deleteVerificationRequest(
    identifier: string,
    token: string,
    secret: string
  ) {
    const hashedToken = hashToken(token);
    const id = hashToken(`${identifier}:${hashedToken}:${secret}`);
    await data.verificationrequests.delete({ id });
  }

  function hashToken(token: string): string {
    return createHash('sha256').update(`${token}${secretOption}`).digest('hex');
  }

  return {
    createUser,
    getUser,
    getUserByEmail,
    getUserByAccount,
    getSessionAndUser,
    getUserByCredentials,
    updateUser,
    deleteUser,
    linkAccount,
    unlinkAccount,
    createSession,
    getSession,
    updateSession,
    deleteSession,
    createVerificationRequest,
    getVerificationRequest,
    deleteVerificationRequest,
  };
};
