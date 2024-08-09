import { decipad } from './decipad';
import { gsheets } from './gsheets';
import { notion } from './notion';
import { mysql } from './mysql';
import { csv } from './csv';
import { hubspot } from './hubspot';

export default [gsheets, decipad, notion, mysql, csv, hubspot];
export { decipad, gsheets, notion, mysql, csv, hubspot };
