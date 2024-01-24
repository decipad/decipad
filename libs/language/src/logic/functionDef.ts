// eslint-disable-next-line no-restricted-imports
import {
  AST,
  RuntimeError,
  getIdentifierString,
  logic,
  prettyPrintAST,
} from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { eqC } from '@decipad/language-logic';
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
      switch (bodyVal.type) {
        case 'constraint-function': {
          if (callingNode) {
            args.push(realm.logicVar(callingNode));
          }
          const pkg3 = bodyVal.value(...args)(pkg2);
          if (pkg3 === false) {
            return pkg3;
          }
          if (callingNode) {
            return eqC(
              realm.logicVar(callingNode),
              pkg3.find(realm.logicVar(bodyVal.node)) as logic.Val
            )(pkg);
          }
          return pkg;
        }
        case 'constraint': {
          const pkg3 = bodyVal.value.proc(pkg2);
          if (pkg3 === false) {
            return pkg3;
          }

          if (callingNode) {
            return eqC(
              realm.logicVar(callingNode),
              pkg3.find(realm.logicVar(bodyVal.node)) as logic.Val
            )(pkg);
          }
          return pkg;
        }
        // fn = bodyVal.value.fn;
        // break;
        case 'ref': {
          const value = pkg2.find(bodyVal.value);
          if (value != null && !isLvar(value) && callingNode) {
            return eqC(realm.logicVar(callingNode), value)(pkg);
          }
          return pkg;
        }
        default:
          throw new RuntimeError(
            `unexpected ${bodyVal.type} as body of ${prettyPrintAST(node)})}`
          );
      }
    };

  return {
    type: 'constraint-function',
    value: constraintFn,
    overflows,
    priority:
      bodyVal.type === 'constraint-function' ||
      bodyVal.type === 'constraint' ||
      bodyVal.type === 'goal'
        ? bodyVal.priority
        : 0,
    node,
  };
};
