// eslint-disable-next-line no-restricted-imports
import { AST } from '@decipad/language';
import { getIdentifierString } from '../utils/many';
import { blockToML } from './blockToML';
import { Computer } from '..';

export const functionDefinitionToML = async (
  funcDef: AST.FunctionDefinition,
  computer: Computer
): Promise<string> => {
  const funcName = getIdentifierString(funcDef.args[0]);
  const realFuncName =
    (funcName && computer.latestExprRefToVarNameMap.get(funcName)) ?? funcName;
  return `<mrow>
    <mi>${realFuncName}</mi>
    <mo fence="true">(</mo>
      ${funcDef.args[1].args
        .map((arg) => `<mi>${getIdentifierString(arg)}</mi>`)
        .join('<mo>,</mo><mspace />')}
    <mo fence="true">)</mo>
    <mspace />
    <mo>=</mo>
    <mspace />
    ${await blockToML(funcDef.args[2], computer)}
  </mrow>`;
};
