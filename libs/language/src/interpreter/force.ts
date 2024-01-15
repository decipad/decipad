// eslint-disable-next-line no-restricted-imports
import { RuntimeError, type AST, Value } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { makeGoalFromConstraint } from '@decipad/language-logic';
import { Realm } from './Realm';
import { evaluateASTNodeLogic } from './logic';

export const evaluateForce = (
  realm: Realm,
  node: AST.Force
): Value.LogicGoal => {
  const newConstraint = evaluateASTNodeLogic(realm, node.args[0]);
  if (newConstraint.type !== 'constraint') {
    throw new RuntimeError(`force: unexpected type ${newConstraint.type}`);
  }
  return Value.LogicGoal.fromGoal(makeGoalFromConstraint(newConstraint.value));
};
