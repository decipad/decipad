import asap from '@architect/asap';
import handle from '../handle';

const params = {
  cacheControl: 'max-age=0',
  spa: true,
  sandboxPath: 'public',
  env: process.env.ARC_ENV || 'testing',
};
export const handler = handle(asap(params));
