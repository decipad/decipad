import { decipad } from './decipad';
import { gsheets } from './gsheets';
import { mysql } from './mysql';
import { postgresql } from './postgresql';
import { notion } from './notion';

export default [gsheets, decipad, postgresql, mysql, notion];
export { gsheets, decipad, postgresql, mysql, notion };
