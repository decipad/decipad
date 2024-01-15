// eslint-disable-next-line no-restricted-imports
import { AST, RuntimeError, logic } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { getBuiltinByName } from '@decipad/language-builtins';
// eslint-disable-next-line no-restricted-imports
import {
  eqC,
  makeConstraint,
  makeGoalFromConstraint,
} from '@decipad/language-logic';
import { Realm } from './Realm';
import { getIdentifierString } from '../utils';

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
        value: {
          type: 'logic_var',
          name: node.args[0],
        },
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
      };
    }
    case 'function-definition': {
      const [, args, body] = node.args;
      const argValues = args.args.map((arg) => ({
        type: 'logic_var' as const,
        name: getIdentifierString(arg),
      }));

      const constraintFn: logic.ConstraintFn =
        (...args) =>
        (pkg) => {
          const bodyVal = evaluateASTNodeLogic(realm, body);
          if (bodyVal.type === 'constraint-function') {
            const pkg2 = args.reduce<logic.Package>((p, v, argIndex) => {
              const argValue = p.find(v);
              if (argValue == null) {
                throw new RuntimeError('unexpected missing argument');
              }
              if ((argValue as logic.LogicVar).type !== 'logic_var') {
                return p.extendBinding(
                  argValues[argIndex],
                  argValue as logic.Val
                );
              }
              return p;
            }, pkg);
            return bodyVal.value(...args)(pkg2);
          }
          return pkg;
        };

      return {
        type: 'constraint-function',
        value: constraintFn,
      };
    }
    case 'function-call': {
      const [fn, ...args] = node.args;
      const funcName = getIdentifierString(fn);

      const constraintsLastArg: logic.LogicVar = {
        type: 'logic_var',
        name: node,
      };

      const userFunc = realm.functions.get(funcName);

      let constraintFn: logic.ConstraintFn | undefined;
      if (userFunc) {
        const userFuncLogicValue = evaluateASTNodeLogic(realm, userFunc);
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
      if (constraintFn == null) {
        throw new RuntimeError(`No constraint function for ${funcName}`);
      }

      const constraintArgs: Array<logic.LogicVar | logic.Val> = args[0].args
        .map((arg) => {
          const argLogicValue = evaluateASTNodeLogic(realm, arg);
          if (argLogicValue.type === 'constraint') {
            throw new RuntimeError('unexpected constraint as argument');
          }
          if (argLogicValue.type === 'constraint-function') {
            return realm.logicVar(arg);
          }
          return argLogicValue.value;
        })
        .concat(constraintsLastArg);

      console.log('constraintArgs', constraintArgs);
      console.log('funcName', funcName);
      return {
        type: 'constraint' as const,
        value: makeConstraint(constraintFn, constraintArgs, funcName),
      };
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
  if (value.type === 'constraint') {
    console.log('is constraint');
    realm.logicGoals.push(makeGoalFromConstraint(value.value));
  }
  node.logicValue = value;
  return value;
};
