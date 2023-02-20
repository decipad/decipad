import DeciNumber from '@decipad/number';
import { AST, parseExpression } from '..';
import { findLiteralNumber, SimplisticValue } from './common';
import { getIdentifierString } from '../utils';

/**
 * Checks if `sourceCode` is a simple value.
 *
 * A simple value is a number, a percentage, or a number with a unit.
 */
export function isValue(
  sourceCode: AST.Expression | string,
  definedVariables = new Set<string>()
): sourceCode is SimplisticValue {
  if (typeof sourceCode === 'string' && sourceCode.trim() === '') return true;

  const exp =
    typeof sourceCode === 'string'
      ? parseExpression(sourceCode).solution
      : sourceCode;

  if (!exp) return false;

  if (exp.type === 'literal' && exp.args[0] === 'number') {
    return true;
  }

  const root = findLiteralNumber(exp);
  if (root == null) return false;
  return isArgListValue(exp, root, definedVariables);
}

const plainExpressionAcceptableFunctions = [
  '**',
  '^',
  'implicit*',
  'unary-',
  'per',
  '/',
  '*',
];
function isArgListValue(
  exp: AST.Expression,
  root: DeciNumber,
  definedVariables = new Set<string>()
): boolean {
  if (isPlainNumber(exp)) {
    return exp.args[1] === root;
  }
  if (exp.type === 'ref') {
    return !definedVariables.has(exp.args[0]);
  }
  if (exp.type === 'function-call') {
    const fname = getIdentifierString(exp.args[0]);

    if (plainExpressionAcceptableFunctions.includes(fname)) {
      const [leftArg, rightArg] = exp.args[1].args;

      if (fname === '**' || fname === '^') {
        return (
          isPlainNumber(rightArg) &&
          isArgListValue(leftArg, root, definedVariables)
        );
      }

      return (
        isArgListValue(leftArg, root, definedVariables) &&
        isArgListValue(rightArg, root, definedVariables)
      );
    }

    return false;
  }

  return false;
}

function isPlainNumber(exp: AST.Expression) {
  return exp.type === 'literal' && exp.args[0] === 'number' && !exp.args[2];
}
