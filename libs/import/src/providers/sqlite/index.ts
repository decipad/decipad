import { Provider } from '../types';

export const sqlite: Provider = {
  name: 'sqlite',
  matchUrl: (url: URL): boolean => {
    console.log('URL.protocol:', url.protocol);
    return url.protocol === 'sqlite:';
  },
  import: () => {
    throw new Error('Sqlite is not importable');
  },
};
