// eslint-disable-next-line no-restricted-imports
import {
  RuntimeError,
  logic,
  type AST,
  getIdentifierString,
  prettyPrintAST,
} from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import {
  PrioritizedConstraintFn,
  getBuiltinByName,
} from '@decipad/language-builtins';
// eslint-disable-next-line no-restricted-imports
import {
  makeConstraint,
  makeGoalFromConstraint,
} from '@decipad/language-logic';
import { type Realm } from '../interpreter';
import { EvaluateFn } from './types';
import { evaluateFunctionDefLogic } from './functionDef';

const constraintFunctionCall = async (
  realm: Realm,
  constraintFn: PrioritizedConstraintFn,
  node: AST.FunctionCall,
  evaluate: EvaluateFn,
  isRoot = false
): Promise<AST.NodeLogicConstraintValue> => {
  const [fn, ...args] = node.args;
  const funcName = getIdentifierString(fn);
  const constraintArgs: Array<logic.LogicVar | logic.Val> = await Promise.all(
    args[0].args.map(async (arg) => {
      const argLogicValue = await evaluate(realm, arg);
      if (argLogicValue.type === 'constraint') {
        return realm.logicVar(arg);
      }
      if (
        argLogicValue.type === 'constraint-function' ||
        argLogicValue.type === 'goal'
      ) {
        throw new RuntimeError(`unexpected ${argLogicValue} as argument`);
      }
      return argLogicValue.value;
    })
  );

  const { constraint, overflows } = constraintFn;
  console.log('overflows', overflows);
  if (overflows) {
    constraintArgs.push(realm.logicVar(node));
  }

  console.log(
    'making constraint',
    prettyPrintAST(node),
    funcName,
    constraintArgs
  );

  return {
    type: 'constraint' as const,
    value: makeConstraint(constraint, constraintArgs, funcName),
    isRoot,
    priority: constraintFn.priority,
    overflows: constraintFn.overflows,
    node,
  };
};

const maybeConstraintFunctionCall = async (
  realm: Realm,
  node: AST.FunctionCall,
  evaluate: EvaluateFn
): Promise<AST.NodeLogicValue | undefined> => {
  const [fn] = node.args;
  const funcName = getIdentifierString(fn);

  const userFunc = realm.functions.get(funcName);

  let constraintFn: PrioritizedConstraintFn | undefined;
  let overflows = false;
  if (userFunc) {
    const userFuncLogicValue = await evaluateFunctionDefLogic(
      realm,
      userFunc,
      evaluate,
      node
    );
    console.log('userFuncLogicValue.type', userFuncLogicValue.type);
    if (userFuncLogicValue.type !== 'constraint-function') {
      return userFuncLogicValue;
    }

    overflows = userFuncLogicValue.overflows;
    constraintFn = {
      constraint: userFuncLogicValue.value,
      priority: userFuncLogicValue.priority,
      overflows: userFuncLogicValue.overflows,
    };
  } else {
    const builtin = getBuiltinByName(funcName);
    if (!builtin) {
      return undefined;
    }
    constraintFn = builtin.constraint;
    overflows = constraintFn?.overflows ?? false;
  }
  if (constraintFn != null) {
    console.log(
      'will constraintFunctionCall',
      prettyPrintAST(node),
      constraintFn
    );
    return constraintFunctionCall(
      realm,
      constraintFn,
      node,
      evaluate,
      overflows || !!userFunc // isRoot if and only if it overflows
    );
  }
  return undefined;
};

const maybeUnifyFunctionCall = async (
  realm: Realm,
  node: AST.FunctionCall,
  evaluate: EvaluateFn
): Promise<AST.NodeLogicGoalValue | undefined> => {
  const [fn, ...args] = node.args;
  const funcName = getIdentifierString(fn);
  const builtin = getBuiltinByName(funcName);
  if (!builtin) {
    throw new RuntimeError(`Unknown function ${funcName}`);
  }
  const { unifyGoals } = builtin;
  if (!unifyGoals) {
    return undefined;
  }
  let maxPriority = 0;
  const constraintArgs: Array<logic.Goal> = await Promise.all(
    args[0].args.map(async (arg) => {
      const argLogicValue = await evaluate(realm, arg);
      if (argLogicValue.type === 'constraint') {
        maxPriority = Math.max(maxPriority, argLogicValue.priority);
        console.log('maybeUnifyFunctionCall', argLogicValue.value);
        return makeGoalFromConstraint(argLogicValue.value);
      }

      throw new RuntimeError(`unexpected ${argLogicValue.type} as argument`);
    })
  );

  console.log('maybeUnifyFunctionCall going to unify using', unifyGoals.name);

  return {
    type: 'goal',
    value: unifyGoals(...constraintArgs),
    priority: maxPriority,
  };
};

export const evaluateFunctionCallLogic = async (
  realm: Realm,
  node: AST.FunctionCall,
  evaluate: EvaluateFn
): Promise<AST.NodeLogicValue> => {
  const [fn] = node.args;
  const funcName = getIdentifierString(fn);

  const result =
    (await maybeConstraintFunctionCall(realm, node, evaluate)) ??
    (await maybeUnifyFunctionCall(realm, node, evaluate));
  if (result == null) {
    throw new RuntimeError(`No constraint function for ${funcName}`);
  }
  return result;
};
