import type { AST, Context } from '..';
import { ParseRet } from './parse';
import { getDefinedSymbol } from './utils';

export const getVisibleVariables = (
  program: ParseRet[],
  blockId: string,
  inferContext: Context
): ReadonlySet<string> => {
  const index = program.findIndex((block) => block.id === blockId);
  if (index === -1) {
    return new Set();
  }

  const statementsUntil = program
    .slice(0, index + 1)
    .flatMap((parseRet) => parseRet.type === 'identified-block'? parseRet.block.args : []);

  const vars = new Set<string>();

  const lastStatement = statementsUntil[statementsUntil.length-1];
  for (const stat of statementsUntil) {
    const sym = getDefinedSymbol(stat)?.split(':').pop();
    if (sym) {
      vars.add(sym);

      const type = inferContext.stack.get(sym);
      if (type?.columnNames != null) {
        for (const col of type.columnNames) {
          // Columns are visible within a table
          if(stat === lastStatement){
            vars.add(col);
          }
          vars.add(`${sym}.${col}`);
        }
      }
    }
  }

  return vars;
};
