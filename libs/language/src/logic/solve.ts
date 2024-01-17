// eslint-disable-next-line no-restricted-imports
import { and, eq, run, type RunResult } from '@decipad/language-logic';
import { customUnique, dequal } from '@decipad/utils';
import type { PrioritizedGoal, Realm } from '../interpreter/Realm';
import { AST, Value, logic } from '..';
import { evaluateRefLogic } from './ref';

export type FilteredRunResult = Array<boolean | logic.Val>;

const filterResult = (result: RunResult): FilteredRunResult => {
  return customUnique(
    result.map((r) => r[0]).filter(Boolean),
    dequal
  ) as FilteredRunResult;
};

const sortGoals = (a: PrioritizedGoal, b: PrioritizedGoal): number => {
  return b.priority - a.priority;
};

export const evaluateSolution = async (
  realm: Realm,
  name: string,
  node: AST.Node
): Promise<Value.LogicSolutionsValue> => {
  const refLogic = await evaluateRefLogic(realm, name);
  const goals = realm.logicGoals;
  if (refLogic?.type === 'value') {
    const newGoal = eq(realm.logicVar(name), refLogic.value);
    goals.push({
      goal: newGoal,
      priority: 0,
      node,
    });
  }
  const allGoals = and(...goals.sort(sortGoals).map((g) => g.goal));
  const result = run(allGoals, realm.logicVar(name));

  return Value.LogicSolutionsValue.fromResult({
    type: 'solutions',
    value: filterResult(result),
  });
};
