// eslint-disable-next-line no-restricted-imports
import {
  and,
  eq,
  isDomain,
  REAL_DOMAIN,
  run,
  type RunResult,
} from '@decipad/language-logic';
// eslint-disable-next-line no-restricted-imports
import { Result } from '@decipad/language-types';
import { customUnique, dequal } from '@decipad/utils';
import type { PrioritizedGoal, Realm } from '../interpreter/Realm';
import { AST, Value, logic } from '..';
import { evaluateRefLogic } from './ref';
import DeciNumber, { N } from '@decipad/number';

export type FilteredRunResult = Array<logic.Val>;

const MAX_GOAL_RUN_CYCLES = 100;

const filterResult = (result: RunResult): FilteredRunResult => {
  return customUnique(
    result
      .map((r) => r[0])
      .filter(Boolean)
      .map((r) => (r === true ? REAL_DOMAIN : r)),
    dequal
  ) as FilteredRunResult;
};

const logicNumberToNumber = (n: logic.LogicNumber): DeciNumber => {
  switch (n) {
    case logic.inf:
      return N(Infinity);
    case logic.minusInf:
      return N(-Infinity);
  }
  return n;
};

const UNIVERSAL: Result.LogicDomain = [N(Infinity), N(-Infinity)];

const domainToResultSolution = (
  domain: logic.Domain
): Result.ResultSolutions['value'][number] =>
  typeof domain === 'boolean'
    ? UNIVERSAL // booleans are only true at this point
    : [logicNumberToNumber(domain.min), logicNumberToNumber(domain.max)];

const oneFilteredRunResultToSolutionResult = (
  result: FilteredRunResult[number]
): Result.ResultSolutions['value'][number] =>
  isDomain(result) || typeof result === 'boolean'
    ? domainToResultSolution(result)
    : logicNumberToNumber(result);

const toValueResult = (result: FilteredRunResult): Result.ResultSolutions => ({
  type: 'solutions',
  value: result.map(oneFilteredRunResultToSolutionResult),
});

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
  try {
    const result = run(allGoals, realm.logicVar(name), MAX_GOAL_RUN_CYCLES);

    return Value.LogicSolutionsValue.fromResult(
      toValueResult(filterResult(result))
    );
  } catch (err) {
    console.error('Error evaluating solution', err);
    throw err;
  }
};
