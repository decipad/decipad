import { type AST } from '..';
import { assertIdentifier } from './isIdentifier';

export const getIdentifierString = (node: AST.Identifier): string => {
  assertIdentifier(node);
  const { args } = node;
  return args[0];
};
