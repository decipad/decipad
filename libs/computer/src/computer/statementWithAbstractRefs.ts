import { walkAst } from '@decipad/language';
import { getExprRef, type AST } from '..';
import { getIdentifierString } from '../utils';
import { VarNameToBlockMap } from './types';

export const statementWithAbstractRefs = <T extends AST.Statement>(
  stmt: T,
  varNameToBlockMap: VarNameToBlockMap,
  toUserlandRef: (ref: string) => string = (ref: string) => {
    const block = varNameToBlockMap.get(ref);
    if (block) {
      return block.definesVariable ?? block.definesTableColumn?.[1] ?? ref;
    }
    return ref;
  },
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
  },
  localIdentifiers = new Set<string>()
): [T, string[]] => {
  const blockDependencies: string[] = [];

  walkAst(stmt, (node) => {
    switch (node.type) {
      case 'funcref': {
        const refName = toUserlandRef(getIdentifierString(node));
        const definedInBlock = varNameToBlockMap.get(refName);
        if (definedInBlock) {
          blockDependencies.push(definedInBlock.id);
        }
        maybeReplaceIdentifier(node);
        break;
      }
      case 'ref': {
        const refName = toUserlandRef(getIdentifierString(node));
        const definedInBlock = varNameToBlockMap.get(refName);
        if (definedInBlock) {
          blockDependencies.push(definedInBlock.id);
        }
        if (!localIdentifiers.has(refName)) {
          maybeReplaceIdentifier(node);
        }
        break;
      }
      case 'property-access': {
        const [expr, colRef] = node.args;
        if (expr.type === 'ref') {
          const [tableName, colName] = [expr, colRef]
            .map(getIdentifierString)
            .map(toUserlandRef);
          const tableBlock = varNameToBlockMap.get(tableName);
          if (tableBlock) {
            blockDependencies.push(tableBlock.id);
          }
          colRef.args[0] = colName;
          const colRefName = [expr, colRef].map(getIdentifierString).join('.');
          const colBlock = varNameToBlockMap.get(colRefName);
          if (colBlock) {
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
