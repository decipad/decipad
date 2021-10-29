import { removeEncodedKey } from '@decipad/services/blobs/pads';
import handle from '../handle';

export const handler = handle(async (docPaths) => {
  for (const path of docPaths) {
    try {
      await removeEncodedKey(path);
    } catch (err) {
      console.error('Error removing doc');
      console.error(err);
    }
  }
});
