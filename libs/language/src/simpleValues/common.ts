import DeciNumber, { N } from '@decipad/number';
import type { AST } from '..';
import { prefixCurrencies } from '../grammar/tokenizer';

interface SimplisticCall extends AST.FunctionCall {
  args: [AST.FuncRef, AST.ArgList & { args: SimplisticValue[] }];
}

/** A subset of the language that describes a simple number and optional unit */
export type SimplisticValue =
  | Extract<AST.Expression, { type: 'literal' | 'ref' }>
  | SimplisticCall;

/** Finds the literal number (left-most) of an AST.Expression */
export function findLiteralNumber(exp: AST.Expression): DeciNumber | undefined {
  if (exp.type === 'literal' && exp.args[0] === 'number') {
    return exp.args[2] === 'percentage' ? exp.args[1].mul(N(100)) : exp.args[1];
  }
  if (exp.type === 'function-call') {
    const funcArgs = exp.args[1].args;
    if (
      funcArgs[0].type === 'ref' &&
      prefixCurrencies.includes(funcArgs[0].args[0])
    ) {
      return findLiteralNumber(funcArgs[1]);
    }
    return findLiteralNumber(funcArgs[0]);
  }
  return undefined;
}
