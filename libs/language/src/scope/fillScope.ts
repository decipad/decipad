import { getDefined } from '@decipad/utils';
import { AST } from '../parser';
import { getIdentifierString, isAssignment, isNode } from '../utils';
import { Scope } from './Scope';
import { Identifier } from '../parser/ast-types';

const nodeTypesThatDefineSubScope = new Set<AST.Node['type']>([
  'table',
  'function-definition',
]);

const nodesThatBorrowScope = new Set<AST.Node['type']>([
  'table-column-assign',
  'matrix-assign',
]);

const fillNodeScope = (node: AST.Node, parent: AST.Node): void => {
  const parentScope = getDefined(parent.scope);
  if (isAssignment(node)) {
    const def = node.args[0];
    const symbol = getIdentifierString(def);
    if (!parentScope.has(symbol)) {
      parentScope.set(symbol, node);
    }
  }
  if (nodeTypesThatDefineSubScope.has(node.type)) {
    const newScope = new Scope(parentScope);
    node.scope = newScope;
  }
  if (nodesThatBorrowScope.has(node.type)) {
    const def = node.args[0];
    const symbol = getIdentifierString(def as Identifier);
    const scopeNode = parentScope.get(symbol);
    if (scopeNode && scopeNode.scope) {
      node.scope = scopeNode.scope;
    } else {
      node.scope = parentScope;
    }
  }
  for (const child of node.args) {
    if (isNode(child)) {
      fillNodeScope(child, node);
    }
  }
};

const fillBlockScope = (block: AST.Block, rootScope: Scope): void => {
  block.scope = rootScope;
  for (const node of block.args) {
    fillNodeScope(node, block);
  }
};

export const fillScope = (program: AST.Block[]): void => {
  const rootScope = new Scope();
  for (const block of program) {
    fillBlockScope(block, rootScope);
  }
};
