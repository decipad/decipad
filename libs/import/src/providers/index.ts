import { Computer } from '@decipad/computer';
import { ImportElementSource } from '@decipad/editor-types';
import { gsheets } from './gsheets';
import { decipad } from './decipad';
import { airtable } from './airtable';
import { ImportOptions } from '../import';
import { ImportResult, SourceUrlParseResponse } from '../types';

type Import = (
  computer: Computer,
  url: URL,
  options: ImportOptions
) => Promise<ImportResult[]>;

interface Provider {
  name: string;
  matchUrl: (url: URL) => boolean;
  import: Import;
  parseSourceUrl?: (url: string) => SourceUrlParseResponse;
}

export default [gsheets, decipad, airtable];
const providers: Partial<Record<ImportElementSource, Provider>> = {
  gsheets,
  decipad,
  airtable,
};
export { providers };
