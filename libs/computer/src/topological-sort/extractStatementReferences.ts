// eslint-disable-next-line no-restricted-imports
import { AST, walkAst } from '@decipad/language';
import { getIdentifierString } from '../utils';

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
