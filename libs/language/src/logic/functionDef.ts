// eslint-disable-next-line no-restricted-imports
import { AST, RuntimeError, logic } from '@decipad/language-types';
import { EvaluateFn } from './types';
import { getIdentifierString } from '../utils';
import { type Realm } from '../interpreter';
import { prettyPrintAST } from '../parser/utils';

const immediateBodyValTypes = new Set<AST.NodeLogicValue['type']>([
  'goal',
  'ref',
  'value',
]);

export const evaluateFunctionDefLogic = async (
  realm: Realm,
  node: AST.FunctionDefinition,
  evaluate: EvaluateFn
): Promise<AST.NodeLogicValue> => {
  const [, args, body] = node.args;
  const argValues = args.args.map((arg) =>
    realm.logicVar(getIdentifierString(arg))
  );
  const bodyVal = await evaluate(realm, body.args[0]);
  if (immediateBodyValTypes.has(bodyVal.type)) {
    return bodyVal;
  }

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
        case 'constraint-function':
          return bodyVal.value(...args)(pkg2);
        case 'constraint':
          return bodyVal.value.fn(...args)(pkg2);
        default:
          throw new RuntimeError(
            `unexpected ${bodyVal.type} as body of ${prettyPrintAST(node)})}`
          );
      }
    };

  return {
    type: 'constraint-function',
    value: constraintFn,
    priority:
      bodyVal.type === 'constraint-function' ||
      bodyVal.type === 'constraint' ||
      bodyVal.type === 'goal'
        ? bodyVal.priority
        : 0,
  };
};
