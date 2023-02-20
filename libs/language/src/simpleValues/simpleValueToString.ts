import { N } from '@decipad/number';
import { operators } from '../builtins/operators/operators';
import { getIdentifierString } from '../utils';
import { SimplisticValue } from './common';

/** Turns a simple value (an ast that passed `isValue`) into a string parsable by decilang. Returns undefined on error. */
export function simpleValueToString(exp: SimplisticValue): string | undefined {
  switch (exp.type) {
    case 'literal': {
      if (exp.args[0] === 'number') {
        if (exp.args[2] === 'percentage') {
          return `${exp.args[1].mul(N(100)).toString()}%`;
        }
        return exp.args[1].toString();
      }
      return undefined;
    }
    case 'function-call': {
      const [
        fNameAst,
        {
          args: [arg1, arg2],
        },
      ] = exp.args;

      const fname = getIdentifierString(fNameAst);
      if (fname === 'unary-') {
        return `-${simpleValueToString(arg1)}`;
      }

      if (fname === 'implicit*') {
        return `${simpleValueToString(arg1)} ${simpleValueToString(arg2)}`;
      }

      const builtin = operators[fname];

      if (!builtin) return undefined;

      if (builtin.operatorKind === 'infix') {
        return `${simpleValueToString(arg1)} ${fname} ${simpleValueToString(
          arg2
        )}`;
      }

      if (builtin.operatorKind === 'prefix') {
        return `${fname}${simpleValueToString(arg1)}`;
      }

      return undefined;
    }

    case 'ref': {
      return exp.args[0];
    }

    default: {
      return undefined;
    }
  }
}
