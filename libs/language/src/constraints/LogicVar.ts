/* eslint-disable camelcase */
import { has_type } from './utils';

export interface LogicVar {
  type: 'logic_var';
  name?: string;
}

export const is_lvar = (v: unknown): v is LogicVar => has_type(v, 'logic_var');
export const lvar = (name?: string): LogicVar => ({ type: 'logic_var', name });
