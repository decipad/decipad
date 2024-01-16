// eslint-disable-next-line no-restricted-imports
import { and, run, type RunResult } from '@decipad/language-logic';
import { customUnique, dequal } from '@decipad/utils';
import type { Realm } from '../interpreter/Realm';
import { Value, logic } from '..';

export type FilteredRunResult = Array<boolean | logic.Val>;

const filterResult = (result: RunResult): FilteredRunResult => {
  return customUnique(
    result.map((r) => r[0]).filter(Boolean),
    dequal
  ) as FilteredRunResult;
};

export const evaluateSolution = (
  realm: Realm,
  name: string
): Value.LogicSolutionsValue => {
  const allGoals = and(...realm.logicGoals);
  const result = run(allGoals, realm.logicVar(name));

  return Value.LogicSolutionsValue.fromResult({
    type: 'solutions',
    value: filterResult(result),
  });
};
