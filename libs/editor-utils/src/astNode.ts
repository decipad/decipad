// Need this retval ambiguity for the typings to adapt to every kind of AST.Node

import type { AST } from '@decipad/computer';

// eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
export const astNode = <
  T extends AST.Node['type'],
  RetNode extends Extract<AST.Node, { type: T }>
>(
  type: T,
  parseErrors: AST.ParseErrors,
  ...args: RetNode['args']
) => ({ type, args, parseErrors } as RetNode);

export const astColumn = (
  items: AST.Expression[],
  parseErrors?: AST.ParseErrors
): AST.Column =>
  astNode('column', undefined, astNode('column-items', parseErrors, ...items));
