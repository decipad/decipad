// eslint-disable-next-line no-restricted-imports
import { AST } from '@decipad/language-types';

const isNode = (arg: unknown): arg is AST.Node =>
  arg != null && typeof arg === 'object' && 'type' in arg;

export const flattenNodes = (node: AST.Node): AST.Node[] => {
  const nodes: AST.Node[] = [node];
  if (node.args) {
    node.args.forEach((arg) => {
      if (isNode(arg)) {
        nodes.push(...flattenNodes(arg));
      }
    });
  }
  return nodes;
};
