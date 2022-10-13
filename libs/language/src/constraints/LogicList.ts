/* eslint-disable camelcase */
import { has_type } from './utils';

interface LogicList<T> extends Array<T> {
  type: 'logic_list';
}

export const is_logic_list = <T>(v: unknown): v is LogicList<T> =>
  has_type(v, 'logic_list');

export const list = <T>(...args): LogicList<T> => {
  const l = Array.prototype.slice.call(args);
  (l as LogicList<T>).type = 'logic_list';
  return l as LogicList<T>;
};
