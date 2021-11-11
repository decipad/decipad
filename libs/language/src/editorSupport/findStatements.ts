import { Token } from 'moo';
import { tokenize } from '../grammar';

type StatementType =
  | 'variable'
  | 'table'
  | 'function-declaration'
  | 'expression';

export interface Statement {
  type: StatementType;
  line: number;
}

export const findStatements = (source: string): Statement[] => {
  const tokensPerLine = source
    .split('\n')
    .map((line) => tokenize(line).filter((t) => t.type !== 'ws'));

  let inTable = 0;
  const countCurlyBrackets = (tokens: Token[]) =>
    tokens.forEach((tok) => {
      if (tok.type === 'leftCurlyBracket') inTable++;
      if (tok.type === 'rightCurlyBracket') inTable--;
      if (inTable < 0) inTable = 0;
    });

  return tokensPerLine.flatMap((tokens, line): Statement[] => {
    if (inTable) {
      countCurlyBrackets(tokens);
      return [];
    }

    if (tokens[0]?.type === 'identifier' && tokens[1]?.text === '=') {
      if (tokens[2]?.type === 'leftCurlyBracket') {
        countCurlyBrackets(tokens);
        return [{ type: 'table', line }];
      } else {
        return [{ type: 'variable', line }];
      }
    } else if (
      tokens[0]?.type === 'identifier' &&
      tokens[0]?.value === 'function' &&
      tokens[1]?.type === 'identifier'
    ) {
      return [{ type: 'function-declaration', line }];
    } else if (tokens.length) {
      return [{ type: 'expression', line }];
    } else {
      return [];
    }
  });
};
