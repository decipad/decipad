import { removeVersionedKey } from '@decipad/services/blobs/pads';
import handle from '../handle';

type ErrorWithCodeAndStatusCode = Error & {
  code: string;
  statusCode: string | number;
};

export const handler = handle(async (docPaths) => {
  for (const path of docPaths) {
    try {
      await removeVersionedKey(path);
    } catch (_err) {
      const err = _err as ErrorWithCodeAndStatusCode;
      if (
        err.statusCode !== 404 &&
        err.statusCode !== 403 &&
        err.code !== 'NoSuchKey'
      ) {
        console.error('Error removing doc with path', path);
        console.error(err);
      }
    }
  }
});
