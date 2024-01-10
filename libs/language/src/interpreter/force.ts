// eslint-disable-next-line no-restricted-imports
import { AST, RuntimeError, Value, constraints } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { getBuiltinByName } from '@decipad/language-builtins';
import { Realm } from './Realm';
import { makeDomain } from '../constraints/Domain';
import { getOfType, getIdentifierString } from '../utils';
import pSeries from 'p-series';
import { getDefined } from '@decipad/utils';

const evaluateBuiltinCallDomain = async (
  funcName: string,
  args: constraints.Domain[]
): Promise<constraints.Domain> => {
  const op = getDefined(
    getBuiltinByName(funcName),
    `panic: builtin not found: ${funcName}`
  );

  if (!op.inferCounterDomain) {
    throw new RuntimeError(`Cannot infer domain for builtin ${funcName}`);
  }

  return op.inferCounterDomain(args);
};

const evaluateExpressionDomain = async (
  realm: Realm,
  domain: constraints.Domain,
  node: AST.Expression
): Promise<constraints.Domain> => {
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
          (arg) => async () => evaluateExpressionDomain(realm, domain, arg)
        )
      );
      if (realm.functions.has(funcName)) {
        const fn = getDefined(realm.functions.get(funcName));
        const [, argNames, body] = fn.args;
      } else {
        // let's try built-in functions
        return evaluateBuiltinCallDomain(funcName, args);
      }
    }
  }
};

export const evaluateForce = async (
  realm: Realm,
  node: AST.Force
): Promise<Value.DomainValue> => {
  const domain = await evaluateExpressionDomain(
    realm,
    realm.domain,
    node.args[0]
  );
  realm.domain = domain;
  return Value.DomainValue.fromDomain(domain);
};
