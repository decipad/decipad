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

type BracketType = '(' | '[' | '{';

export const findStatements = (source: string): Statement[] => {
  const tokensPerLine = source
    .split('\n')
    .map((line) => tokenize(line).filter((t) => t.type !== 'ws'));

  const bracketStack: BracketType[] = [];
  const popBracket = (bracketType: BracketType) => {
    const popped = bracketStack.pop();
    if (popped !== bracketType) bracketStack.length = 0;
  };

  const matchBrackets = (tokens: Token[]) =>
    tokens.forEach((tok) => {
      if (tok.type === 'leftCurlyBracket') bracketStack.push('{');
      if (tok.type === 'rightCurlyBracket') popBracket('{');
      if (tok.type === 'leftSquareBracket') bracketStack.push('[');
      if (tok.type === 'rightSquareBracket') popBracket('[');
      if (tok.type === 'leftParen') bracketStack.push('(');
      if (tok.type === 'rightParen') popBracket('(');
    });

  return tokensPerLine.flatMap((tokens, line): Statement[] => {
    const inBrackets = bracketStack.length > 0;
    matchBrackets(tokens);

    if (inBrackets) {
      return [];
    }

    if (tokens[0]?.type === 'identifier' && tokens[1]?.text === '=') {
      if (tokens[2]?.type === 'leftCurlyBracket') {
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
