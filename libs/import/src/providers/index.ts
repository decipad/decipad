import { ImportElementSource } from '@decipad/editor-types';
import { gsheets } from './gsheets';
import { decipad } from './decipad';
import { airtable } from './airtable';
import { ImportProvider } from '../types';

export default [gsheets, decipad, airtable];
const providers: Partial<Record<ImportElementSource, ImportProvider>> = {
  gsheets,
  decipad,
  airtable,
};
export { providers };
