// eslint-disable-next-line no-restricted-imports
import { AST, operators, type FullBuiltinSpec } from '@decipad/language';
import { getIdentifierString } from '../utils';
import { expressionToML } from './expressionToML';
import { Computer } from '../computer/Computer';

const defaultFuncitonCallToML = async (
  opName: string,
  args: AST.ArgList,
  computer: Computer
) => {
  const argsML = (
    await Promise.all(
      args.args.map(async (arg) => expressionToML(arg, computer))
    )
  ).join('<mo>,</mo><mspace />');
  return `<mrow>
    <mo>${opName}</mo>
    <mo fence="true">(</mo>
      ${argsML}
    <mo fence="true">)</mo>
  </mrow>`;
};

export const functionCallToML = async (
  fCall: AST.FunctionCall,
  computer: Computer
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
        await Promise.all(
          args.args.map(async (arg) => expressionToML(arg, computer))
        )
      ) ?? defaultFuncitonCallToML(originalFunctionName, args, computer)
    );
  }
  return '';
};
