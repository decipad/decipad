// eslint-disable-next-line no-restricted-imports
import { RuntimeError, type AST, Value } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { and, makeGoalFromConstraint } from '@decipad/language-logic';
import { Realm } from './Realm';
import { evaluateASTNodeLogic } from './logic';

export const evaluateForce = (
  realm: Realm,
  node: AST.Force
): Value.LogicGoalValue => {
  const newConstraint = evaluateASTNodeLogic(realm, node.args[0]);
  if (newConstraint.type !== 'constraint') {
    throw new RuntimeError(`force: unexpected type ${newConstraint.type}`);
  }
  const goal = makeGoalFromConstraint(newConstraint.value);
  realm.logicGoal = and(realm.logicGoal, goal);
  return Value.LogicGoalValue.fromGoal(goal);
};
