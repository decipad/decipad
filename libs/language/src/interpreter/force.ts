// eslint-disable-next-line no-restricted-imports
import { RuntimeError, type AST, Value } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { makeGoalFromConstraint } from '@decipad/language-logic';
import { Realm } from './Realm';
import { evaluateASTNodeLogic } from '../logic/logic';

export const evaluateForce = (
  realm: Realm,
  node: AST.Force
): Value.LogicGoalValue => {
  const newConstraint = evaluateASTNodeLogic(realm, node.args[0]);
  if (newConstraint.type === 'constraint') {
    return Value.LogicGoalValue.fromGoal(
      makeGoalFromConstraint(newConstraint.value)
    );
  }
  if (newConstraint.type === 'goal') {
    return Value.LogicGoalValue.fromGoal(newConstraint.value);
  }
  throw new RuntimeError(`force: unexpected ${newConstraint.type}`);
};
