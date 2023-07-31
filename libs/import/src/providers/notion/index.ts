import { Provider } from '../types';
import { importNotionFromGraphQl } from './importNotion';

export const notion: Provider = {
  name: 'notion',
  matchUrl: (url) => url.hostname === 'notion.so',
  import: importNotionFromGraphQl,
};
