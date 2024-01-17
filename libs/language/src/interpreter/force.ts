// eslint-disable-next-line no-restricted-imports
import { RuntimeError, type AST, Value, logic } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { makeGoalFromConstraint } from '@decipad/language-logic';
import { Realm } from './Realm';
import { evaluateASTNodeLogic } from '../logic/logic';

export const evaluateForce = async (
  realm: Realm,
  node: AST.Force
): Promise<Value.LogicGoalValue> => {
  const nodeLogic = await evaluateASTNodeLogic(realm, node.args[0]);
  let goal: logic.Goal | undefined;
  if (nodeLogic.type === 'constraint') {
    goal = makeGoalFromConstraint(nodeLogic.value);
  } else if (nodeLogic.type === 'goal') {
    goal = nodeLogic.value;
  }
  if (goal) {
    realm.logicGoals.unshift(goal);
    return Value.LogicGoalValue.fromGoal(goal);
  }
  throw new RuntimeError(`force: unexpected ${nodeLogic.type}`);
};
