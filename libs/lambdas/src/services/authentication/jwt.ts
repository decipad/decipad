import NextAuthJWT from 'next-auth/jwt';
import { auth as authConfig } from '../../config';

const config = authConfig().jwt;

export const jwt = {
  ...config,
  encode: NextAuthJWT.encode,
  decode: NextAuthJWT.decode,
};
