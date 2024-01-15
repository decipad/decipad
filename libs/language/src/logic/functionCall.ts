// eslint-disable-next-line no-restricted-imports
import { RuntimeError, logic, type AST } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { getBuiltinByName } from '@decipad/language-builtins';
// eslint-disable-next-line no-restricted-imports
import { makeConstraint } from '@decipad/language-logic';
import { type Realm } from '../interpreter';
import { getIdentifierString } from '../utils';

export type EvaluateFn = (realm: Realm, node: AST.Node) => AST.NodeLogicValue;

const constraintFunctionCall = (
  realm: Realm,
  constraintFn: logic.ConstraintFn,
  node: AST.FunctionCall,
  evaluate: EvaluateFn
): AST.NodeLogicConstraintValue => {
  const constraintsLastArg: logic.LogicVar = realm.logicVar(node);
  const [fn, ...args] = node.args;
  const funcName = getIdentifierString(fn);
  const constraintArgs: Array<logic.LogicVar | logic.Val> = args[0].args
    .map((arg) => {
      const argLogicValue = evaluate(realm, arg);
      if (argLogicValue.type === 'constraint') {
        return realm.logicVar(arg);
      }
      if (argLogicValue.type === 'constraint-function') {
        throw new RuntimeError('unexpected constraint function as argument');
      }
      return argLogicValue.value;
    })
    .concat(constraintsLastArg);

  return {
    type: 'constraint' as const,
    value: makeConstraint(constraintFn, constraintArgs, funcName),
  };
};

const maybeConstraintFunctionCall = (
  realm: Realm,
  node: AST.FunctionCall,
  evaluate: EvaluateFn
): AST.NodeLogicConstraintValue | undefined => {
  const [fn] = node.args;
  const funcName = getIdentifierString(fn);

  const userFunc = realm.functions.get(funcName);

  let constraintFn: logic.ConstraintFn | undefined;
  if (userFunc) {
    const userFuncLogicValue = evaluate(realm, userFunc);
    if (userFuncLogicValue.type !== 'constraint-function') {
      throw new RuntimeError(
        `Unexpected user function logic value of type${userFuncLogicValue.type}`
      );
    }
    constraintFn = userFuncLogicValue.value;
  } else {
    const builtin = getBuiltinByName(funcName);
    if (!builtin) {
      throw new RuntimeError(`Unknown function ${funcName}`);
    }
    constraintFn = builtin.constraint;
  }
  if (constraintFn != null) {
    return constraintFunctionCall(realm, constraintFn, node, evaluate);
  }
  return undefined;
};

export const evaluateFunctionCallLogic = (
  realm: Realm,
  node: AST.FunctionCall,
  evaluate: EvaluateFn
): AST.NodeLogicConstraintValue => {
  const [fn] = node.args;
  const funcName = getIdentifierString(fn);

  const result = maybeConstraintFunctionCall(realm, node, evaluate);
  if (result == null) {
    throw new RuntimeError(`No constraint function for ${funcName}`);
  }
  return result;
};
