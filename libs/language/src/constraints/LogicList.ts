/* eslint-disable camelcase */
import { LogicVar } from './LogicVar';
import { has_type } from './utils';

export interface LogicList extends Array<LogicVar> {
  type: 'logic_list';
}

export const is_logic_list = (v: unknown): v is LogicList =>
  has_type(v, 'logic_list');

export const list = (...args: LogicVar[]): LogicList => {
  const l = Array.prototype.slice.call(args);
  (l as LogicList).type = 'logic_list';
  return l as LogicList;
};
