// eslint-disable-next-line no-restricted-imports
import { AST } from '@decipad/language';
import { statementToML } from './statementToML';
import { Computer } from '..';

export const blockToML = async (
  block: AST.Block,
  computer: Computer
): Promise<string> => {
  return (
    await Promise.all(block.args.map(async (s) => statementToML(s, computer)))
  )
    .map((statememtML) => `<mrow>${statememtML}</mrow>`)
    .join('\n');
};
