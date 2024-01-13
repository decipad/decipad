// eslint-disable-next-line no-restricted-imports
import { AST, RuntimeError, Value, logic } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { getBuiltinByName } from '@decipad/language-builtins';
// eslint-disable-next-line no-restricted-imports
import { isStream, lvar, makeGoal } from '@decipad/language-logic';
import { Realm } from './Realm';
import { getOfType, getIdentifierString } from '../utils';
import pSeries from 'p-series';
import { getDefined } from '@decipad/utils';

const evaluateBuiltinCallPackage = (
  funcName: string,
  args: Array<logic.LogicVar | logic.Val>
): logic.ConstraintFn => {
  const op = getDefined(
    getBuiltinByName(funcName),
    `panic: builtin not found: ${funcName}`
  );

  if (!op.constraint) {
    throw new RuntimeError(`Cannot infer domain for builtin ${funcName}`);
  }

  return op.constraint(args);
};

const evaluateExpressionLogic = async (
  realm: Realm,
  node: AST.Expression
): Promise<logic.Val | logic.LogicVar | logic.ConstraintFn> => {
  switch (node.type) {
    case 'literal': {
      if (node.args[0] === 'number') {
        return node.args[1];
      }
      throw new RuntimeError(
        `not implemented: solving for literals of type ${node.args[0]}`
      );
    }
    case 'ref': {
      return lvar(node.args[0]);
    }
    case 'function-call': {
      const funcName = getIdentifierString(node.args[0]);
      const funcArgs = getOfType('argument-list', node.args[1]).args;

      const args = await pSeries(
        funcArgs.map((arg) => async () => evaluateExpressionLogic(realm, arg))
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
  throw new Error('should not reach here');
};

const isGoal = (
  value: logic.Goal | logic.Val | logic.LogicVar | logic.Domain
): value is logic.Goal => isStream(value);

export const evaluateForce = async (
  realm: Realm,
  node: AST.Force
): Promise<Value.LogicGoal> => {
  const newConstraint = await evaluateExpressionLogic(realm, node.args[0]);
  if (
    newConstraint === false ||
    (newConstraint != null &&
      typeof newConstraint === 'object' &&
      ((newConstraint as logic.LogicVar).type === 'logic_var' ||
        (newConstraint as logic.DomainObject).type === 'domain'))
  ) {
    throw new RuntimeError('Expected a constraint');
  }

  const newGoal = makeGoal();

  return Value.LogicGoal.fromGoal();
};
