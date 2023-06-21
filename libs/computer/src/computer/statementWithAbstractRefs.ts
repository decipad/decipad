import { walkAst } from '@decipad/language';
import { type AST } from '..';
import { getIdentifierString } from '../utils';
import { VarNameToBlockMap } from './types';
import { maybeReplaceIdentifierWith } from './maybeReplaceIdentifierWith';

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
  maybeReplaceIdentifier: (
    identifier: AST.Identifier
  ) => string | false = maybeReplaceIdentifierWith(varNameToBlockMap),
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
        } else if (node.previousVarName) {
          node.args[0] = node.previousVarName;
        }
        if (!localIdentifiers.has(refName)) {
          const replaced = maybeReplaceIdentifier(node);
          if (replaced) {
            node.previousVarName = replaced;
          }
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
