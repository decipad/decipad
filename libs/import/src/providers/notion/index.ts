import { Provider } from '../types';
import { importNotion } from './importNotion';

export const notion: Provider = {
  name: 'notion',
  matchUrl: (url) => url.hostname === 'notion.so',
  import: importNotion,
};
