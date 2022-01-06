import {
  parensCountingTokenizer,
  STATEMENT_SEP_TOKEN_TYPE,
} from '@decipad/language';

function trim(s: string): string {
  return s.trim();
}

export function splitCodeIntoStatements(code: string): string[] {
  let pending: string[] = [];
  const resultStatements = Array.from(
    parensCountingTokenizer.reset(code)
  ).reduce<string[]>((statements, token) => {
    if (token.type === STATEMENT_SEP_TOKEN_TYPE) {
      pending.push(token.text);
      statements.push(pending.join(''));
      pending = [];
    } else {
      pending.push(token.text);
    }
    return statements;
  }, []);

  if (pending.length) {
    resultStatements.push(pending.join(''));
  }
  return resultStatements.filter(Boolean).map(trim); // remove empty statements
}
