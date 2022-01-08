import {
  parensCountingTokenizer,
  STATEMENT_SEP_TOKEN_TYPE,
} from '@decipad/language';

export function splitCodeIntoStatements(code: string): string[] {
  let pending: string[] = [];
  const resultStatements = Array.from(
    parensCountingTokenizer.reset(code)
  ).reduce<string[]>((statements, token) => {
    pending.push(token.text);
    if (token.type === STATEMENT_SEP_TOKEN_TYPE) {
      statements.push(pending.join(''));
      pending = [];
    }
    return statements;
  }, []);

  if (pending.length) {
    resultStatements.push(pending.join(''));
  }
  return resultStatements; // remove empty statements
}
