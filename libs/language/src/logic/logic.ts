// eslint-disable-next-line no-restricted-imports
import {
  AST,
  RuntimeError,
  getIdentifierString,
  logic,
  prettyPrintAST,
} from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
// eslint-disable-next-line no-restricted-imports
import {
  eqC,
  makeConstraint,
  makeGoalFromConstraint,
} from '@decipad/language-logic';
import { evaluateFunctionCallLogic } from './functionCall';
import { type Realm } from '../interpreter';
import { evaluateFunctionDefLogic } from './functionDef';
import { evaluateRefLogic } from './ref';
import { type PrioritizedGoal } from '../interpreter/Realm';

const sideEffectFreeEvaluateASTNodeLogic = async (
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
        value: makeConstraint(eqC, args, '=='),
        isRoot: true,
        priority: 0,
        overflows: false,
        node,
      };
    }
    case 'function-definition': {
      return evaluateFunctionDefLogic(realm, node, evaluateASTNodeLogic);
    }
    case 'function-call': {
      return evaluateFunctionCallLogic(realm, node, evaluateASTNodeLogic);
    }
  }
  console.trace(`logic not implemented for AST node of type ${node.type}`);
  throw new RuntimeError(
    `logic not implemented for AST node of type ${node.type}`
  );
};

const unguardedEvaluateASTNodeLogic = async (
  realm: Realm,
  node: AST.Node,
  forceNoRoot: boolean
): Promise<AST.NodeLogicValue> => {
  const value = await sideEffectFreeEvaluateASTNodeLogic(realm, node);
  let goal: PrioritizedGoal | undefined;
  if (!forceNoRoot) {
    if (value.type === 'constraint' && value.isRoot) {
      goal = {
        goal: makeGoalFromConstraint(value.value),
        priority: value.priority,
        node,
      };
    } else if (value.type === 'goal') {
      goal = {
        goal: value.value,
        priority: value.priority,
        node,
      };
    }
  }
  if (goal) {
    // console.log(
    //   'adding goal from',
    //   value.type !== 'ref' && value.type !== 'value'
    //     ? prettyPrintAST(value.node)
    //     : value
    // );
    realm.logicGoals.push(goal);
  }
  return value;
};

export const evaluateASTNodeLogic = async (
  realm: Realm,
  node: AST.Node,
  forceNoRoot = false
): Promise<AST.NodeLogicValue> => {
  try {
    return await unguardedEvaluateASTNodeLogic(realm, node, forceNoRoot);
  } catch (err) {
    console.error(
      `Error caught while evaluating AST node logic for node ${prettyPrintAST(
        node
      )}`
    );
    throw err;
  }
};
