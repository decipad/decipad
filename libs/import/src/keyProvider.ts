import { fetch } from '@decipad/fetch';
import { KeyProvider } from './types';

export const keyProvider = (): KeyProvider => ({
  async getKey(source) {
    const resp = await fetch(`/api/externalkeys/${encodeURIComponent(source)}`);
    if (!resp.ok) {
      // eslint-disable-next-line no-console
      console.error(`Error fetching external key${resp.statusText}`);
      return undefined;
    }
    return resp.json();
  },
});
