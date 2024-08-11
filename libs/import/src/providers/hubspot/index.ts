import type { Provider } from '../types';
import { importHubspot } from './importHubspot';

export const hubspot: Provider = {
  name: 'hubspot',
  matchUrl: (url) => url.hostname.includes('hubspot.com'),
  import: importHubspot,
};
