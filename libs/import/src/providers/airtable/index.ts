import { importAirtable } from './importAirtable';
import { parseAirtableSourceUrl } from './parseAirtableSourceUrl';

export const airtable = {
  name: 'airtable',
  matchUrl: (url: URL): boolean => url.hostname === 'airtable.com',
  import: importAirtable,
  parseSourceUrl: parseAirtableSourceUrl,
};
