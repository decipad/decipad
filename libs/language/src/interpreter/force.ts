// eslint-disable-next-line no-restricted-imports
import { AST, RuntimeError, Value, logic } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { getBuiltinByName } from '@decipad/language-builtins';
// eslint-disable-next-line no-restricted-imports
import { makeDomain } from '@decipad/language-logic';
import { Realm } from './Realm';
import { getOfType, getIdentifierString } from '../utils';
import pSeries from 'p-series';
import { getDefined } from '@decipad/utils';

const evaluateBuiltinCallPackage = async (
  funcName: string,
  args: logic.Package[]
): Promise<logic.Domain> => {
  const op = getDefined(
    getBuiltinByName(funcName),
    `panic: builtin not found: ${funcName}`
  );

  if (!op.inferCounterDomain) {
    throw new RuntimeError(`Cannot infer domain for builtin ${funcName}`);
  }

  return op.inferCounterDomain(args);
};

const evaluateExpressionPackage = async (
  realm: Realm,
  pkg: logic.Package,
  node: AST.Expression
): Promise<logic.Package> => {
  switch (node.type) {
    case 'literal': {
      if (node.args[0] === 'number') {
        return makeDomain(node.args[1], node.args[1]);
      }
      throw new RuntimeError(
        `not implemented: solving for literals of type ${node.args[0]}`
      );
    }
    case 'function-call': {
      const funcName = getIdentifierString(node.args[0]);
      const funcArgs = getOfType('argument-list', node.args[1]).args;

      const args = await pSeries(
        funcArgs.map(
          (arg) => async () => evaluateExpressionPackage(realm, pkg, arg)
        )
      );
      if (realm.functions.has(funcName)) {
        const fn = getDefined(realm.functions.get(funcName));
        const [, argNames, body] = fn.args;
      } else {
        // let's try built-in functions
        return evaluateBuiltinCallPackage(funcName, args);
      }
    }
  }
};

export const evaluateForce = async (
  realm: Realm,
  node: AST.Force
): Promise<Value.LogicValue> => {
  const newPackage = await evaluateExpressionPackage(
    realm,
    realm.logicPackage,
    node.args[0]
  );
  realm.logicPackage = newPackage;
  return Value.LogicValue.fromPackage(newPackage);
};
