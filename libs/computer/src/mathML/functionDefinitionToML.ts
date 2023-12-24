// eslint-disable-next-line no-restricted-imports
import { AST } from '@decipad/language';
import { getIdentifierString } from '../utils/many';
import { blockToML } from './blockToML';

export const functionDefinitionToML = async (
  funcDef: AST.FunctionDefinition
): Promise<string> => {
  const funcName = getIdentifierString(funcDef.args[0]);
  return `<mrow>
    <mi>${funcName}</mi>
    <mo fence="true">(</mo>
      ${funcDef.args[1].args
        .map((arg) => `<mi>${getIdentifierString(arg)}</mi>`)
        .join('<mo>,</mo><mspace />')}
    <mo fence="true">)</mo>
    <mspace />
    <mo>=</mo>
    <mspace />
    ${await blockToML(funcDef.args[2])}
  </mrow>`;
};
