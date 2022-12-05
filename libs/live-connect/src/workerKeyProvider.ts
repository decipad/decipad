import { KeyProvider, keyProvider } from '@decipad/import';
import { needsExternalTokenError } from './needsExternalTokenError';

export const workerKeyProvider = (): KeyProvider => {
  const keys = keyProvider();

  return {
    async getKey(source) {
      const key = await keys.getKey(source);
      if (!key) {
        throw needsExternalTokenError(source);
      }
      return key;
    },
  };
};
