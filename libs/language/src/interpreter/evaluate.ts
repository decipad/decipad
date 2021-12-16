import pSeries from 'p-series';

import { AST } from '..';
import { callBuiltin } from '../builtins';
import { getOfType, getDefined, getIdentifierString } from '../utils';
import { getDateFromAstForm, getTimeUnit } from '../date';
import { resolve as resolveData } from '../data';
import { expandDirectiveToValue } from '../directives';

import { Realm } from './Realm';
import {
  Scalar,
  Range,
  Date,
  Column,
  Value,
  TimeQuantity,
  UnknownValue,
} from './Value';
import { evaluateTable } from './table';
import { evaluateData } from './data';
import { RuntimeError } from '.';

// Gets a single value from an expanded AST.

// exhaustive switch
// eslint-disable-next-line consistent-return
export async function evaluate(
  realm: Realm,
  node: AST.Statement | AST.Expression
): Promise<Value> {
  switch (node.type) {
    case 'literal': {
      switch (node.args[0]) {
        case 'number':
        case 'string':
        case 'boolean': {
          return Scalar.fromValue(node.args[1]);
        }
        default: {
          throw new Error(
            `not implemented: literals with type ${node.args[0]}`
          );
        }
      }
    }
    case 'time-quantity': {
      return TimeQuantity.fromASTArgs(node.args);
    }
    case 'assign': {
      const varName = getIdentifierString(node.args[0]);
      const value = await evaluate(realm, node.args[1]);
      realm.stack.set(varName, value);
      return value;
    }
    case 'ref': {
      return getDefined(realm.stack.get(getIdentifierString(node)));
    }
    case 'externalref': {
      const { value } = getDefined(realm.externalData.get(node.args[0]));
      return value;
    }
    case 'function-call': {
      const funcName = getIdentifierString(node.args[0]);
      const funcArgs = getOfType('argument-list', node.args[1]).args;
      const args = await pSeries(
        funcArgs.map((arg) => () => evaluate(realm, arg))
      );

      if (funcName === 'previous') {
        return realm.previousValue ?? args[0];
      } else if (realm.functions.has(funcName)) {
        const customFunc = getDefined(realm.functions.get(funcName));
        console.log('customFunc:', customFunc, args);

        return realm.stack.withPush(async () => {
          for (let i = 0; i < args.length; i++) {
            const argName = getIdentifierString(customFunc.args[1].args[i]);

            realm.stack.set(argName, args[i]);
          }

          const funcBody: AST.Block = customFunc.args[2];

          console.log('funcBody:', funcBody);

          for (let i = 0; i < funcBody.args.length; i++) {
            // TODO should this be parallel?
            // eslint-disable-next-line no-await-in-loop
            const value = await evaluate(realm, funcBody.args[i]);

            console.log('value:', value);

            if (i === funcBody.args.length - 1) {
              return value;
            }
          }

          throw new RuntimeError('function is empty');
        });
      } else {
        const argTypes = funcArgs.map((arg) => {
          console.log('getting node type for', arg);
          try {
            const type = getDefined(realm.inferContext.nodeTypes.get(arg));
            console.log('got');
            return type;
          } catch (err) {
            console.log('not got', realm.inferContext.nodeTypes);
            throw err;
          }
        });
        const returnType = getDefined(realm.inferContext.nodeTypes.get(node));
        return callBuiltin(funcName, args, argTypes, returnType);
      }
    }
    case 'range': {
      const [start, end] = await pSeries(
        node.args.map((arg) => () => evaluate(realm, getDefined(arg)))
      );

      return Range.fromBounds(start, end);
    }
    case 'sequence': {
      const start = await evaluate(realm, getDefined(node.args[0]));
      const end = await evaluate(realm, getDefined(node.args[1]));

      if (start instanceof Date && end instanceof Date) {
        return Column.fromDateSequence(
          start,
          end,
          getTimeUnit(getIdentifierString(node.args[2] as AST.Ref))
        );
      } else {
        return Column.fromSequence(
          start,
          end,
          await evaluate(realm, node.args[2])
        );
      }
    }
    case 'date': {
      const [dateMs, specificity] = getDateFromAstForm(node.args);
      return Date.fromDateAndSpecificity(dateMs, specificity);
    }
    case 'column': {
      const values: Value[] = await pSeries(
        node.args[0].args.map((v) => () => evaluate(realm, v))
      );

      return Column.fromValues(values);
    }
    case 'table': {
      return evaluateTable(realm, node);
    }
    case 'property-access': {
      const table = (await evaluate(realm, node.args[0])) as Column;
      const valueIndex = getDefined(table.valueNames?.indexOf(node.args[1]));

      return getDefined(table.values[valueIndex]);
    }
    case 'function-definition': {
      const funcName = getIdentifierString(getDefined(node.args[0]));
      realm.functions.set(funcName, node);

      // Typecheck ensures this isn't used as a result
      // but we want to always return something
      return UnknownValue;
    }
    case 'imported-data': {
      const [url, contentType] = node.args;
      return evaluateData(
        realm,
        await resolveData({ url, contentType, fetch: realm.inferContext.fetch })
      );
    }
    case 'directive': {
      const [name, ...args] = node.args;
      return expandDirectiveToValue(realm, name, args);
    }
  }
}
