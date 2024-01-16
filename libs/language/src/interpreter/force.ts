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
  console.log('evaluateForce: nodeLogic', nodeLogic);
  let goal: logic.Goal | undefined;
  if (nodeLogic.type === 'constraint') {
    goal = makeGoalFromConstraint(nodeLogic.value);
  }
  if (nodeLogic.type === 'goal') {
    goal = nodeLogic.value;
  }
  if (goal) {
    realm.logicGoals.push(goal);
    return Value.LogicGoalValue.fromGoal(goal);
  }
  throw new RuntimeError(`force: unexpected ${nodeLogic.type}`);
};
