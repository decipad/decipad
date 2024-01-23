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
import { eqC } from '@decipad/language-logic';
import { vToString } from 'libs/language-logic/src/utils';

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
        case 'constraint': {
          const pkg3 = bodyVal.value.proc(pkg2);
          if (pkg3 === false) {
            return pkg3;
          }

          if (callingNode) {
            return pkg3.extendBinding(
              realm.logicVar(callingNode),
              pkg3.find(realm.logicVar(bodyVal.node)) as logic.Val
            );
          }
          return pkg3;
        }
        // fn = bodyVal.value.fn;
        // break;
        case 'ref': {
          console.log('is ref 1');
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
      if (fn) {
        if (callingNode) {
          args.push(realm.logicVar(callingNode));
        }
        console.log(
          'fn args',
          callingNode && prettyPrintAST(callingNode),
          args.map(vToString)
        );
        return fn(...args)(pkg2); // TODO: we don't want the parameter crap mixed in the returned bindings...
      }
      throw new RuntimeError('unexpected');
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
  };
};
