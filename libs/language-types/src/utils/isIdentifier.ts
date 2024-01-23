import { type AST } from '..';
import { isNode } from './isNode';

const identifierTypes: Record<AST.Identifier['type'], true> = {
  ref: true,
  catdef: true,
  def: true,
  tabledef: true,
  tablepartialdef: true,
  funcdef: true,
  'generic-identifier': true,
  funcref: true,
  coldef: true,
  colref: true,
  externalref: true,
};

export const isIdentifier = (value: unknown): value is AST.Identifier =>
  isNode(value) && identifierTypes[(value as AST.Identifier).type] === true;

export function assertIdentifier(
  value: unknown
): asserts value is AST.Identifier {
  if (!isIdentifier(value)) {
    throw new TypeError(
      `panic: identifier expected on node of type ${
        (value as AST.Statement)?.type
      } and arg[0] of type ${typeof (value as AST.Statement)?.args[0]}`
    );
  }
}
