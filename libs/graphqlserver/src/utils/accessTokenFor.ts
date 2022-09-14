import { User } from '@decipad/backendtypes';
import {
  authenticate,
  AuthResult,
  jwt as jwtConf,
} from '@decipad/services/authentication';
import { encode, JWTEncodeParams } from 'next-auth/jwt';

const credentialHasUserOrSecret = (cred: AuthResult) =>
  !!cred.user || !!cred.secret;

const generateToken = async (
  secret: string,
  options: Partial<JWTEncodeParams>
): Promise<string> => {
  return encode({
    ...jwtConf,
    token: { accessToken: secret },
    ...options,
  });
};

export type Purpose = 'pubsub';

const purposes: Record<Purpose, Partial<JWTEncodeParams>> = {
  pubsub: {
    maxAge: 5 * 60, // 5 minutes
  },
};

export const accessTokenFor = async (
  user: User,
  purpose: Purpose
): Promise<string> => {
  const firstCompleteCredential = credentials.find(credentialHasUserOrSecret);
  if (firstCompleteCredential && event.queryStringParameters?.for) {
    const purposeName = event.queryStringParameters.for;
    const purpose = purposes[purposeName];
    if (!purpose) {
      return {
        statusCode: 406,
        body: 'No such purpose',
      };
    }
    if (firstCompleteCredential.user && firstCompleteCredential.secret) {
      const token = await generateToken(
        firstCompleteCredential.secret,
        purpose
      );
      return token;
    }
    if (firstCompleteCredential.secret) {
      return firstCompleteCredential.secret;
    }
  }
  return 'guest';
};
