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
  const blockDependencies: string[] = [];
  walkAst(stmt, (node) => {
    switch (node.type) {
      case 'ref':
      case 'funcref':
        const refName = getIdentifierString(node);
        const definedInBlock = varNameToBlockMap.get(refName);
        if (definedInBlock) {
          blockDependencies.push(definedInBlock.id);
        }
        maybeReplaceIdentifier(node);
        break;
      case 'property-access': {
        const [expr, colRef] = node.args;
        if (expr.type === 'ref') {
          const tableName = getIdentifierString(expr);
          const tableBlock = varNameToBlockMap.get(tableName);
          if (tableBlock) {
            blockDependencies.push(tableBlock.id);
          }
          const colRefName = [expr, colRef].map(getIdentifierString).join('.');
          const colBlock = varNameToBlockMap.get(colRefName);
          console.log('colBlock', colBlock);
          if (colBlock) {
            const columnName = colBlock.definesTableColumn?.[1];
            if (columnName) {
              colRef.args[0] = columnName;
            }
            blockDependencies.push(colBlock.id);
          }
          const colFullRef = [expr, colRef].map(getIdentifierString).join('.');
          const colRefBlock = varNameToBlockMap.get(colFullRef);
          if (colRefBlock) {
            blockDependencies.push(colRefBlock.id);
          }
        }
      }
    }
  });

  return [stmt, blockDependencies];
};
