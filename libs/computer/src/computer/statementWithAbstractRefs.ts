import { walkAst } from '@decipad/language';
import { getExprRef, type AST } from '..';
import { getIdentifierString } from '../utils';

export const statementWithAbstractRefs = <T extends AST.Statement>(
  stmt: T,
  varNameToBlockMap: Map<string, string>,
  maybeReplaceIdentifier: (identifier: AST.Identifier) => boolean = (
    identifier: AST.Identifier
  ): boolean => {
    const name = getIdentifierString(identifier);
    const blockId = varNameToBlockMap.get(name);
    if (blockId) {
      identifier.args[0] = getExprRef(blockId);
      return true;
    }
    return false;
  }
): [T, string[]] => {
  const blockDepencies: string[] = [];
  walkAst(stmt, (node) => {
    switch (node.type) {
      case 'ref':
        const refName = getIdentifierString(node);
        const definedInBlock = varNameToBlockMap.get(refName);
        if (definedInBlock) {
          blockDepencies.push(definedInBlock);
        }
        maybeReplaceIdentifier(node);
        break;
      case 'property-access': {
        const [expr, colRef] = node.args;
        if (expr.type === 'ref') {
          const colFullRef = [expr, colRef].map(getIdentifierString).join('.');
          const colBlock = varNameToBlockMap.get(colFullRef);
          if (colBlock) {
            Object.assign(node, {
              type: 'ref',
              args: [getExprRef(colBlock)],
            });
            blockDepencies.push(colBlock);
          }
        }
      }
    }
  });

  return [stmt, blockDepencies];
};
