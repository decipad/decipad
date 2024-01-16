// eslint-disable-next-line no-restricted-imports
import { AST, RuntimeError, logic } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
// eslint-disable-next-line no-restricted-imports
import {
  eqC,
  makeConstraint,
  makeGoalFromConstraint,
} from '@decipad/language-logic';
import { getIdentifierString } from '../utils';
import { evaluateFunctionCallLogic } from './functionCall';
import { type Realm } from '../interpreter';
import { evaluateFunctionDefLogic } from './functionDef';
import { evaluateRefLogic } from './ref';

const internalEvaluateASTNodeLogic = async (
  realm: Realm,
  node: AST.Node
): Promise<AST.NodeLogicValue> => {
  switch (node.type) {
    case 'literal': {
      const [subType, value] = node.args;
      if (subType !== 'number') {
        throw new RuntimeError(
          `not implemented: literals with type ${subType}`
        );
      }
      return {
        type: 'value',
        value,
      };
    }
    case 'ref': {
      return evaluateRefLogic(realm, node.args[0]);
    }
    case 'assign': {
      const [identifier, value] = node.args;
      const identifierString = getIdentifierString(identifier);
      const valueLogic = await evaluateASTNodeLogic(realm, value);
      if (valueLogic.type === 'constraint') {
        throw new RuntimeError('unexpected constraint');
      }
      const args = [
        realm.logicVar(identifierString),
        valueLogic.value as logic.Val | logic.LogicVar,
      ];
      return {
        type: 'constraint' as const,
        value: makeConstraint(eqC, args, '='),
        isRoot: true,
      };
    }
    case 'function-definition': {
      return evaluateFunctionDefLogic(realm, node, evaluateASTNodeLogic);
    }
    case 'function-call': {
      return evaluateFunctionCallLogic(realm, node, evaluateASTNodeLogic);
    }
  }
  throw new RuntimeError(
    `logic not implemented for AST node of type ${node.type}`
  );
};

export const evaluateASTNodeLogic = async (
  realm: Realm,
  node: AST.Node
): Promise<AST.NodeLogicValue> => {
  if (node.logicValue != null) {
    return node.logicValue;
  }
  const value = await internalEvaluateASTNodeLogic(realm, node);
  let goal: logic.Goal | undefined;
  if (value.type === 'constraint' && value.isRoot) {
    goal = makeGoalFromConstraint(value.value);
  } else if (value.type === 'goal') {
    goal = value.value;
  }
  if (goal) {
    realm.logicGoals.push(goal);
  }
  node.logicValue = value;
  return value;
};
