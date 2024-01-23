// eslint-disable-next-line no-restricted-imports
import { RuntimeError, type AST, Value, logic } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { makeGoalFromConstraint } from '@decipad/language-logic';
import { Realm } from './Realm';
import { evaluateASTNodeLogic } from '../logic/logic';
import { prettyPrintAST } from '../parser/utils';

export const evaluateForce = async (
  realm: Realm,
  node: AST.Force
): Promise<Value.LogicGoalValue> => {
  const nodeLogic = await evaluateASTNodeLogic(realm, node.args[0], true);
  let goal: logic.Goal | undefined;
  let priority = 0;
  if (nodeLogic.type === 'constraint') {
    priority = nodeLogic.priority;
    goal = makeGoalFromConstraint(nodeLogic.value);
  } else if (nodeLogic.type === 'goal') {
    priority = nodeLogic.priority;
    goal = nodeLogic.value;
  }
  if (goal) {
    console.log('pushing goal 2', goal, prettyPrintAST(node));
    realm.logicGoals.push({
      priority,
      goal,
      node,
    });
    return Value.LogicGoalValue.fromGoal(goal);
  }
  throw new RuntimeError(`force: unexpected ${nodeLogic.type}`);
};
