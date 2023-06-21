import { walkAst } from '@decipad/language';
import { getExprRef, type AST } from '..';
import { getIdentifierString } from '../utils';
import { VarNameToBlockMap } from './types';

export const statementWithAbstractRefs = <T extends AST.Statement>(
  stmt: T,
  varNameToBlockMap: VarNameToBlockMap,
  maybeReplaceIdentifier: (identifier: AST.Identifier) => boolean = (
    identifier: AST.Identifier
  ): boolean => {
    const name = getIdentifierString(identifier);
    const block = varNameToBlockMap.get(name);
    if (block) {
      identifier.args[0] = getExprRef(block.id);
      return true;
    }
    return false;
  }
): [T, string[]] => {
  const blockDepencies: string[] = [];
  walkAst(stmt, (node) => {
    switch (node.type) {
      case 'ref':
      case 'funcref':
        const refName = getIdentifierString(node);
        const definedInBlock = varNameToBlockMap.get(refName);
        if (definedInBlock) {
          blockDepencies.push(definedInBlock.id);
        }
        maybeReplaceIdentifier(node);
        break;
      case 'property-access': {
        const [expr, colRef] = node.args;
        if (expr.type === 'ref') {
          const tableName = getIdentifierString(expr);
          const tableBlock = varNameToBlockMap.get(tableName);
          if (tableBlock) {
            blockDepencies.push(tableBlock.id);
          }
          const colRefName = getIdentifierString(colRef);
          const colBlock = varNameToBlockMap.get(colRefName);
          if (colBlock) {
            Object.assign(node, {
              type: 'ref',
              args: [getExprRef(colBlock.id)],
            });
            blockDepencies.push(colBlock.id);
          }
          const colFullRef = [expr, colRef].map(getIdentifierString).join('.');
          const colRefBlock = varNameToBlockMap.get(colFullRef);
          if (colRefBlock) {
            blockDepencies.push(colRefBlock.id);
          }
        }
      }
    }
  });

  return [stmt, blockDepencies];
};
