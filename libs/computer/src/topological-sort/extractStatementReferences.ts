// eslint-disable-next-line no-restricted-imports
import { AST, getIdentifierString, walkAst } from '@decipad/language';

export const extractStatementReferences = (
  statement: AST.Statement
): Set<string> => {
  const refs = new Set<string>();
  walkAst(statement, (node) => {
    if (node.type === 'ref') {
      refs.add(getIdentifierString(node));
    }
  });
  return refs;
};
