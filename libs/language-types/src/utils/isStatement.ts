import { AST } from '..';
import { isNode } from './isNode';

const statementTypesSet = new Set([
  'matrix-assign',
  'categories',
  'assign',
  'table',
  'function-definition',
]);

export const isStatement = (value: unknown): value is AST.Statement =>
  isNode(value) && statementTypesSet.has(value.type);
