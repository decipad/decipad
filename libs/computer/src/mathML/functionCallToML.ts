// eslint-disable-next-line no-restricted-imports
import { AST, operators, type FullBuiltinSpec } from '@decipad/language';
import { getIdentifierString } from '../utils';
import { expressionToML } from './expressionToML';

export const functionCallToML = async (
  fCall: AST.FunctionCall
): Promise<string> => {
  const [fRef, args] = fCall.args;
  let op = operators[getIdentifierString(fRef)];
  while (op?.aliasFor) {
    op = operators[op.aliasFor];
  }
  const builtinSpec = op as FullBuiltinSpec | undefined;
  if (builtinSpec) {
    return builtinSpec.toMathML(
      await Promise.all(args.args.map(expressionToML))
    );
  }
  return '';
};
