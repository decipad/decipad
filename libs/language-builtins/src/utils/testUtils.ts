import { ContextUtils, Value, Unit } from '@decipad/language-types';
import { N } from '@decipad/number';

export const makeContext = (): ContextUtils => ({
  retrieveIndexByName: () => null,
  retrieveVariableTypeByGlobalVariableName: () => null,
  simpleExpressionEvaluate: async () => Promise.resolve(Value.UnknownValue),
});

export function u(
  unit: string | Unit.Unit,
  opts: Partial<Unit.Unit> = {}
): Unit.Unit {
  if (typeof unit === 'string') {
    unit = {
      unit,
      exp: N(1),
      multiplier: N(1),
      known: true,
    };
  }
  return { ...unit, ...opts };
}

export function U(
  units: string | Unit.Unit | Unit.Unit[],
  opts?: Partial<Unit.Unit>
): Unit.Unit[] {
  const unitsArr = Array.isArray(units) ? units : [units];
  return unitsArr.map((unit) => u(unit, opts));
}
