// eslint-disable-next-line no-restricted-imports
import type { constraints as constraintTypes } from '@decipad/language-types';

export const isBinding = (v: unknown): v is Binding => v instanceof Binding;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export class Binding implements constraintTypes.Binding {
  readonly type = 'binding';
  variable: constraintTypes.LogicVar;
  val: constraintTypes.Val | undefined;

  constructor(
    variable: constraintTypes.LogicVar,
    val: constraintTypes.Val | undefined
  ) {
    // frame is a list of bindings
    this.variable = variable;
    this.val = val;
  }
}

export const makeBinding = (
  variable: constraintTypes.LogicVar,
  val: constraintTypes.Val | undefined
) => new Binding(variable, val);
