// eslint-disable-next-line no-restricted-imports
import { AST, operators, type FullBuiltinSpec } from '@decipad/language';
import { getIdentifierString } from '../utils';
import { expressionToML } from './expressionToML';

const defaultFuncitonCallToML = async (opName: string, args: AST.ArgList) => {
  const argsML = (await Promise.all(args.args.map(expressionToML))).join(
    '<mo>,</mo><mspace />'
  );
  return `<mrow>
    <mo>${opName}</mo>
    <mo fence="true">(</mo>
      ${argsML}
    <mo fence="true">)</mo>
  </mrow>`;
};

export const functionCallToML = async (
  fCall: AST.FunctionCall
): Promise<string> => {
  const [fRef, args] = fCall.args;
  const originalFunctionName = getIdentifierString(fRef);
  let op = operators[originalFunctionName];
  while (op?.aliasFor) {
    op = operators[op.aliasFor];
  }
  const builtinSpec = op as FullBuiltinSpec | undefined;
  if (builtinSpec) {
    return (
      builtinSpec.toMathML?.(
        await Promise.all(args.args.map(expressionToML))
      ) ?? defaultFuncitonCallToML(originalFunctionName, args)
    );
  }
  return '';
};
