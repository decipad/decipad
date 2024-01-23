// eslint-disable-next-line no-restricted-imports
import {
  AST,
  RuntimeError,
  getIdentifierString,
  logic,
  prettyPrintAST,
} from '@decipad/language-types';
import { EvaluateFn } from './types';
import { type Realm } from '../interpreter';
import { isLvar } from 'libs/language-logic/src/LogicVar';

const immediateBodyValTypes = new Set<AST.NodeLogicValue['type']>(['value']);

export const evaluateFunctionDefLogic = async (
  realm: Realm,
  node: AST.FunctionDefinition,
  evaluate: EvaluateFn,
  callingNode?: AST.FunctionCall
): Promise<AST.NodeLogicValue> => {
  const [, args, body] = node.args;
  const argValues = args.args.map((arg) =>
    realm.logicVar(getIdentifierString(arg))
  );
  const bodyVal = await evaluate(realm, body.args[0]);
  if (immediateBodyValTypes.has(bodyVal.type)) {
    return bodyVal;
  }

  const overflows =
    bodyVal.type === 'constraint' || bodyVal.type === 'constraint-function'
      ? bodyVal.overflows
      : false;
  const constraintFn: logic.ConstraintFn =
    (...args) =>
    (pkg) => {
      const pkg2 = args.reduce<logic.Package>((p, v, argIndex) => {
        const argValue = p.find(v);
        if (argValue !== null) {
          const name = argValues[argIndex];
          if (name) {
            return p.extendBinding(name, argValue as logic.Val);
          }
        }
        return p;
      }, pkg);
      let fn: logic.ConstraintFn | undefined;
      switch (bodyVal.type) {
        case 'constraint-function':
          fn = bodyVal.value;
          break;
        case 'constraint':
          fn = bodyVal.value.fn;
          break;
        case 'ref': {
          const value = pkg2.find(bodyVal.value);
          if (value != null && !isLvar(value) && callingNode) {
            return pkg2.extendBinding(realm.logicVar(callingNode), value);
          }
          return pkg2;
        }
        default:
          throw new RuntimeError(
            `unexpected ${bodyVal.type} as body of ${prettyPrintAST(node)})}`
          );
      }
      if (fn) {
        return fn(...args)(pkg2);
      }
      return pkg;
    };

  const wrappingConstraintFn: logic.ConstraintFn =
    (...args) =>
    (pkg) => {
      const result = constraintFn(...args)(pkg);
      if (!result) {
        return result;
      }
      // we have to remove the argument bindings from the result
      return argValues.reduce(
        (p, argValue: logic.LogicVar) => p.removeBinding(argValue),
        result
      );
    };

  return {
    type: 'constraint-function',
    value: wrappingConstraintFn,
    overflows,
    priority:
      bodyVal.type === 'constraint-function' ||
      bodyVal.type === 'constraint' ||
      bodyVal.type === 'goal'
        ? bodyVal.priority
        : 0,
  };
};
