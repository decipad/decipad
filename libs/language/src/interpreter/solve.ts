// eslint-disable-next-line no-restricted-imports
import { and, lvar, run } from '@decipad/language-logic';
import { Realm } from './Realm';
import { Value } from '..';

export const evaluateSolution = (
  realm: Realm,
  name: string
): Value.LogicSolutionsValue => {
  const allGoals = and(...realm.logicGoals);
  const result = run(allGoals, lvar(name));

  return Value.LogicSolutionsValue.fromResult({
    type: 'solutions',
    value: result,
  });
};
