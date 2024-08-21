import type { Provider } from '../types';
import { importHubspot } from './importFromHubspot';

export const hubspot: Provider = {
  name: 'hubspot',
  matchUrl: (url) => url.hostname.includes('hubspot.com'),
  import: importHubspot,
};
