/* eslint-disable camelcase */
import { has_type } from './utils';
import { LogicVar } from './LogicVar';

export const is_binding = (v: unknown): v is Binding => has_type(v, 'list');

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Val = any;

export class Binding {
  readonly type = 'binding';
  variable: LogicVar;
  val: Val;

  constructor(variable: LogicVar, val: Val) {
    // frame is a list of bindings
    this.variable = variable;
    this.val = val;
  }

  toString() {
    return `${
      typeof this.variable.name !== 'undefined' ? this.variable.name : '_'
    }=${this.val.toString()}`;
  }
}

export const make_binding = (variable: LogicVar, val: Val) => {
  const b = new Binding(variable, val);
  return b;
};
