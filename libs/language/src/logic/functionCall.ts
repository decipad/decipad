// eslint-disable-next-line no-restricted-imports
import { RuntimeError, logic, type AST } from '@decipad/language-types';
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
import { getIdentifierString } from '../utils';
import { EvaluateFn } from './types';

const constraintFunctionCall = async (
  realm: Realm,
  constraintFn: PrioritizedConstraintFn,
  node: AST.FunctionCall,
  evaluate: EvaluateFn,
  _isRoot = false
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

  const { constraint } = constraintFn;
  const isMissingArgs = constraint.length > constraintArgs.length;
  const isRoot = _isRoot || isMissingArgs;
  if (isRoot) {
    constraintArgs.push(realm.logicVar(node));
  }

  return {
    type: 'constraint' as const,
    value: makeConstraint(constraint, constraintArgs, funcName),
    isRoot,
    priority: constraintFn.priority,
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
  if (userFunc) {
    const userFuncLogicValue = await evaluate(realm, userFunc);
    console.log('CONSTDSDIFJDSFIJSDFERIREW', userFuncLogicValue.type);
    if (userFuncLogicValue.type !== 'constraint-function') {
      return userFuncLogicValue;
    }

    console.log('constraint:', userFuncLogicValue.value);

    constraintFn = {
      constraint: userFuncLogicValue.value,
      priority: userFuncLogicValue.priority,
    };
  } else {
    const builtin = getBuiltinByName(funcName);
    if (!builtin) {
      throw new RuntimeError(`Unknown function ${funcName}`);
    }
    constraintFn = builtin.constraint;
  }
  if (constraintFn != null) {
    return constraintFunctionCall(
      realm,
      constraintFn,
      node,
      evaluate,
      userFunc != null // isRoot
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
        return makeGoalFromConstraint(argLogicValue.value);
      }

      throw new RuntimeError(`unexpected ${argLogicValue.type} as argument`);
    })
  );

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
