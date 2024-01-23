// eslint-disable-next-line no-restricted-imports
import { type logic } from '@decipad/language-types';
import { vToString } from './utils';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export class Binding implements logic.Binding {
  readonly type = 'binding';
  variable: logic.LogicVar;
  val: logic.Val | undefined;

  constructor(variable: logic.LogicVar, val: logic.Val | undefined) {
    if (variable == null) {
      throw new Error('variable is required');
    }
    // frame is a list of bindings
    this.variable = variable;
    this.val = val;
  }

  toString() {
    return `Binding<${vToString(this.variable)}\n    = ${vToString(this.val)}>`;
  }
}

export const makeBinding = (
  variable: logic.LogicVar,
  val: logic.Val | undefined
) => new Binding(variable, val);

export const isBinding = (v: unknown): v is Binding => v instanceof Binding;
