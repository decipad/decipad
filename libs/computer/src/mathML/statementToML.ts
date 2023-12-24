// eslint-disable-next-line no-restricted-imports
import { AST } from '@decipad/language';
import { functionDefinitionToML } from './functionDefinitionToML';
import { expressionToML } from './expressionToML';

export const statementToML = async (
  statement: AST.Statement
): Promise<string> => {
  switch (statement?.type) {
    case 'function-definition':
      return functionDefinitionToML(statement);
    case 'assign':
      break;
    case 'table-column-assign':
      break;
    case 'table':
      break;
    case 'matrix-assign':
      break;
    case 'categories':
      break;
    default:
      return expressionToML(statement);
  }
  return '';
};
