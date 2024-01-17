// eslint-disable-next-line no-restricted-imports
import { AST, RuntimeError, logic } from '@decipad/language-types';
import { EvaluateFn } from './types';
import { getIdentifierString } from '../utils';
import { type Realm } from '../interpreter';

export const evaluateFunctionDefLogic = async (
  realm: Realm,
  node: AST.FunctionDefinition,
  evaluate: EvaluateFn
): Promise<AST.NodeLogicConstraintFunctionValue> => {
  const [, args, body] = node.args;
  const argValues = args.args.map((arg) =>
    realm.logicVar(getIdentifierString(arg))
  );
  const bodyVal = await evaluate(realm, body);

  const constraintFn: logic.ConstraintFn =
    (...args) =>
    (pkg) => {
      if (bodyVal.type === 'constraint-function') {
        const pkg2 = args.reduce<logic.Package>((p, v, argIndex) => {
          const argValue = p.find(v);
          if (argValue == null) {
            throw new RuntimeError('unexpected missing argument');
          }
          if ((argValue as logic.LogicVar).type !== 'logic_var') {
            return p.extendBinding(argValues[argIndex], argValue as logic.Val);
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
    priority:
      bodyVal.type === 'constraint-function' ||
      bodyVal.type === 'constraint' ||
      bodyVal.type === 'goal'
        ? bodyVal.priority
        : 0,
  };
};
