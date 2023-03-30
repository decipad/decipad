import { Provider } from '../types';

export const postgresql: Provider = {
  name: 'postgresql',
  matchUrl: (url: URL): boolean => url.protocol === 'postgresql:',
  import: () => {
    throw new Error('PostgresQL is not importable');
  },
};
