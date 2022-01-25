import pSeries from 'p-series';

import { AST } from '..';
import { callBuiltin } from '../builtins';
import { getOfType, getDefined, getIdentifierString } from '../utils';

import { Realm } from './Realm';
import { Scalar, Value, UnknownValue, FractionValue } from './Value';

// Gets a single value from an expanded AST.

// exhaustive switch
// eslint-disable-next-line consistent-return
export function SimpleExpressionEvaluate(
  realm: Realm,
  node: AST.Statement | AST.Expression
): FractionValue {
  switch (node.type) {
    case 'literal': {
      switch (node.args[0]) {
        case 'number': {
          return FractionValue.fromValue(node.args[1]);
        }
        default: {
          throw new Error(
            `not implemented: literals with type ${node.args[0]}`
          );
        }
      }
    }
    case 'function-call': {
      const funcName = getIdentifierString(node.args[0]);
      const funcArgs = getOfType('argument-list', node.args[1]).args;
      const args = funcArgs.map((arg) => SimpleExpressionEvaluate(realm, arg));
      const argTypes = funcArgs.map((arg) =>
        getDefined(realm.inferContext.nodeTypes.get(arg))
      );
      const returnType = getDefined(realm.inferContext.nodeTypes.get(node));
      const res = callBuiltin(realm, funcName, args, argTypes, returnType);
      if(!(res instanceof FractionValue)){
        throw new Error('complex expression');
      }
      return res;
    }
  }
}

