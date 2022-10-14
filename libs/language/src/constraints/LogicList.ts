import { LogicVar } from './LogicVar';
import { hasType } from './utils';

export interface LogicList extends Array<LogicVar> {
  type: 'logic_list';
}

export const isLogicList = (v: unknown): v is LogicList =>
  hasType(v, 'logic_list');

export const list = (...args: LogicVar[]): LogicList => {
  const l = Array.prototype.slice.call(args);
  (l as LogicList).type = 'logic_list';
  return l as LogicList;
};
