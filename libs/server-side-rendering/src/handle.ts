/* eslint-disable import/no-extraneous-dependencies */
import asap from '@architect/asap';
import { timeout } from '@decipad/utils';
import { trace, captureException } from '@decipad/backend-trace';
import { Handler } from './types';
import { RENDER_TIMEOUT_MS } from './constants';

const fallbackHandlerParams = {
  cacheControl: 'max-age=0',
  spa: true,
  sandboxPath: 'public',
  env: process.env.ARC_ENV || 'testing',
};
export const fallbackHandler = asap(fallbackHandlerParams);

const errorHandler = (handler: Handler): Handler => trace(handler);

export const handle =
  (handler: Handler): Handler =>
  async (req) => {
    const timeoutHandler = async () => {
      await timeout(RENDER_TIMEOUT_MS);
      // report timeout
      await captureException(
        new Error(`render timed out after ${RENDER_TIMEOUT_MS} ms`)
      );
      return fallbackHandler(req);
    };
    return Promise.race([timeoutHandler(), errorHandler(handler)(req)]);
  };
