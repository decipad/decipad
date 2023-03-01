/* eslint-disable import/no-extraneous-dependencies */
import { timeout } from '@decipad/utils';
import { trace, captureException } from '@decipad/backend-trace';
import { Handler, Response } from './types';
import { RENDER_TIMEOUT_MS } from './constants';
import { fallbackHandler } from './fallbackHandler';

export const handle =
  (handler: Handler): Handler =>
  async (req, context, callback) => {
    let replied = false;

    const timeoutHandler = async () => {
      await timeout(RENDER_TIMEOUT_MS);
      if (replied) {
        return;
      }
      // report timeout
      await captureException(
        new Error(`render timed out after ${RENDER_TIMEOUT_MS} ms`)
      );
      return fallbackHandler(req);
    };

    const fallback =
      (h: Handler): Handler =>
      (...args): void | Promise<Response> => {
        const p = h(...args);
        if (p) {
          return p.catch(async (err) => {
            // eslint-disable-next-line no-console
            console.error('Error caught while SSR', err, args[0]);
            await captureException(err);
            replied = true;
            return fallbackHandler(req);
          });
        }
      };

    return Promise.race([
      timeoutHandler(),
      trace(fallback(handler))(req, context, callback),
    ]);
  };
