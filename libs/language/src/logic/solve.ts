// eslint-disable-next-line no-restricted-imports
import { and, eq, run, type RunResult } from '@decipad/language-logic';
import { customUnique, dequal } from '@decipad/utils';
import type { Realm } from '../interpreter/Realm';
import { Value, logic } from '..';
import { evaluateRefLogic } from './ref';

export type FilteredRunResult = Array<boolean | logic.Val>;

const filterResult = (result: RunResult): FilteredRunResult => {
  return customUnique(
    result.map((r) => r[0]).filter(Boolean),
    dequal
  ) as FilteredRunResult;
};

export const evaluateSolution = async (
  realm: Realm,
  name: string
): Promise<Value.LogicSolutionsValue> => {
  const isDefined = await evaluateRefLogic(realm, name);
  const goals = realm.logicGoals;
  if (isDefined?.type === 'value') {
    const newGoal = eq(realm.logicVar(name), isDefined.value);
    goals.unshift(newGoal);
  }
  const allGoals = and(...goals);
  const result = run(allGoals, realm.logicVar(name));

  return Value.LogicSolutionsValue.fromResult({
    type: 'solutions',
    value: filterResult(result),
  });
};
