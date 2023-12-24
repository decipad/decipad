// eslint-disable-next-line no-restricted-imports
import { AST } from '@decipad/language';
import { statementToML } from './statementToML';

export const blockToML = async (block: AST.Block): Promise<string> => {
  return (await Promise.all(block.args.map(statementToML)))
    .map((statememtML) => `<mrow>${statememtML}</mrow>`)
    .join('\n');
};
