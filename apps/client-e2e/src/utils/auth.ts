import assert from 'assert';
import NextAuthJWT from 'next-auth/jwt';
import { Cookie } from 'playwright';
import { User } from '@decipad/backendtypes';
import { tables, authentication } from '@decipad/services';

interface Credentials {
  cookies: Cookie[];
}

interface AuthenticateOptions {
  domain: string,
  secure: boolean,
  sameSite: 'Strict' | 'Lax' | 'None',
}

export async function authenticate(userInput: User, options: AuthenticateOptions): Promise<Credentials> {
  const data = await tables();
  const user = await data.users.get({ id: userInput.id });
  assert(user, `No such user: ${userInput.id}`);
  assert(user.secret, 'User does not have secret');

  const jwtOptions = {
    maxAge: 1000 * 60 * 60 * 24, // 1 day
  }
  // generate token
  const token = await NextAuthJWT.encode({
    ...authentication.jwt,
    token: { accessToken: user.secret },
    ...jwtOptions,
  });

  return {
    cookies: [{
      name: 'next-auth.session-token',
      value: token,
      path: '/',
      expires: now() + jwtOptions.maxAge,
      httpOnly: true,
      ...options,
    }],
  };
}

function now() {
  return Math.round(Date.now() / 1000);
}