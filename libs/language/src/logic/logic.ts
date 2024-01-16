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

const internalEvaluateASTNodeLogic = (
  realm: Realm,
  node: AST.Node
): AST.NodeLogicValue => {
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
      return {
        type: 'ref',
        value: realm.logicVar(node.args[0]),
      };
    }
    case 'assign': {
      const [identifier, value] = node.args;
      const identifierString = getIdentifierString(identifier);
      const valueLogic = evaluateASTNodeLogic(realm, value);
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

export const evaluateASTNodeLogic = (
  realm: Realm,
  node: AST.Node
): AST.NodeLogicValue => {
  if (node.logicValue != null) {
    return node.logicValue;
  }
  const value = internalEvaluateASTNodeLogic(realm, node);
  if (value.type === 'constraint' && value.isRoot) {
    realm.logicGoals.push(makeGoalFromConstraint(value.value));
  } else if (value.type === 'goal') {
    realm.logicGoals.push(value.value);
  }
  node.logicValue = value;
  return value;
};
