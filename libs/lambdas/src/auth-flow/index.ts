import { HttpHandler } from '@architect/functions';
import { User, UserWithSecret } from '@decipad/backendtypes';
import { auth as authConfig } from '@decipad/config';
import { jwt } from '@decipad/services/authentication';
import tables from '@decipad/tables';
import NextAuth, { TokenSet } from 'next-auth';
import adaptReqRes from './adapt-req-res';
import { adapter } from './db-adapter';
import {
  Email,
  // Github // uncommment this when enabling Github logins
} from './providers';
import { signInEmail } from './email';
// import { signInGithub } from './github'; // uncommment this when enabling Github logins

const {
  // providers: { github: githubConfig }, // uncommment this when enabling Github logins
  jwt: jwtConfig,
} = authConfig();

export default function createAuthHandler(): HttpHandler {
  const providers = [
    // Github(githubConfig), // uncommment this when enabling Github logins
    Email(),
  ];

  const callbacks = {
    async signIn(
      user: UserWithSecret,
      account: any,
      metadata: any
    ): Promise<boolean> {
      // uncommment this when enabling Github logins
      // if (account.provider === 'github' && metadata && metadata.id) {
      //   return signInGithub(user, account, metadata);
      // }
      if (account.type === 'email') {
        return signInEmail(user, account, metadata);
      }
      return false;
    },

    async jwt(token: TokenSet, user: UserWithSecret): Promise<TokenSet> {
      if (user) {
        token.accessToken = user.secret;
      }

      return token;
    },

    async session(
      session: Record<string, any>,
      token: TokenSet
    ): Promise<Record<string, any> | null> {
      session.accessToken = token.access_token;
      if (token.access_token) {
        const user = await findUserByAccessToken(token.access_token);

        if (user) {
          Object.assign(session.user, {
            id: user.id,
            name: user.name,
            email: user.email,
            image: user.image,
          });
          return session;
        }
      }
      return null;
    },
  };

  const options = {
    session: {
      jwt: true,
      secret: jwtConfig.secret,
    },
    providers,
    callbacks,
    jwt,
    adapter,
    debug: !!process.env.DEBUG,
    pages: {
      verifyRequest: '/verifyEmail',
    },
  };

  // @ts-expect-error Because next-auth types are apparently mistaken
  return adaptReqRes(NextAuth(options));
}

async function findUserByAccessToken(
  accessToken: string
): Promise<User | undefined> {
  const data = await tables();

  const foundUsers = await data.users.query({
    IndexName: 'bySecret',
    KeyConditionExpression: 'secret = :secret',
    ExpressionAttributeValues: {
      ':secret': accessToken,
    },
  });

  return foundUsers.Items[0];
}
