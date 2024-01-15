// eslint-disable-next-line no-restricted-imports
import { and, run } from '@decipad/language-logic';
import type { Realm } from './Realm';
import { Value } from '..';

export const evaluateSolution = (
  realm: Realm,
  name: string
): Value.LogicSolutionsValue => {
  const allGoals = and(...realm.logicGoals);
  const result = run(allGoals, realm.logicVar(name));

  console.log('SOLVE', name);

  return Value.LogicSolutionsValue.fromResult({
    type: 'solutions',
    value: result,
  });
};
