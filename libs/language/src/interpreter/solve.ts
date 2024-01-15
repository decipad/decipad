// eslint-disable-next-line no-restricted-imports
import { lvar, run } from '@decipad/language-logic';
import { Realm } from './Realm';
import { Value } from '..';

export const evaluateSolution = (
  realm: Realm,
  name: string
): Value.LogicSolutionsValue => {
  const result = run(realm.logicGoal, lvar(name));

  return Value.LogicSolutionsValue.fromResult({
    type: 'solutions',
    value: result,
  });
};
