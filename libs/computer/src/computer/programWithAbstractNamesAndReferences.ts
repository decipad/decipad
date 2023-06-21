import { AST, isAssignment } from '@decipad/language';
import uniq from 'lodash.uniq';
import {
  getExprRef,
  type IdentifiedBlock,
  type Program,
  type ProgramBlock,
} from '..';
import { getIdentifierString } from '../utils';
import { statementWithAbstractRefs } from './statementWithAbstractRefs';
import { BlockDependentsMap, VarNameToBlockMap } from './types';
import {
  ColDef,
  TablePartialDef,
} from '../../../language/src/parser/ast-types';

const identifiedBlockWithAbstractNamesAndReferences = (
  varNameToBlockMap: VarNameToBlockMap,
  blockDependents: BlockDependentsMap
) => {
  const toUserlandRef = (ref: string) => {
    const block = varNameToBlockMap.get(ref);
    if (block) {
      return block.definesVariable ?? block.definesTableColumn?.[1] ?? ref;
    }
    return ref;
  };

  const getDefinedName = (statement: AST.GenericAssignment): string => {
    if (statement.type === 'table-column-assign') {
      return (statement.args.slice(0, 2) as [TablePartialDef, ColDef])
        .map(getIdentifierString)
        .map(toUserlandRef)
        .join('.');
    }
    const [def] = statement.args;
    return toUserlandRef(getIdentifierString(def));
  };

  const maybeReplaceIdentifier = (identifier: AST.Identifier): boolean => {
    const name = getIdentifierString(identifier);
    const block = varNameToBlockMap.get(name);
    if (block) {
      identifier.args[0] = getExprRef(block.id);
      return true;
    }
    return false;
  };

  const addDependent = (blockId: string, dependent: string) => {
    const dependents = blockDependents.get(blockId) ?? [];
    dependents.push(dependent);
    blockDependents.set(blockId, uniq(dependents));
  };

  return (block: IdentifiedBlock): IdentifiedBlock => {
    if (block.block.args.length !== 1) {
      throw new Error(
        `Unexpected block args length: ${block.block.args.length}. Expected 1.`
      );
    }
    const [statement] = block.block.args;
    const definesExprRef = getExprRef(block.id);

    // fill `definesVariable` and `definesTableColumn` in block
    if (!block.definesVariable && statement.type !== 'table-column-assign') {
      if (isAssignment(statement)) {
        block.definesVariable = getIdentifierString(statement.args[0]);
      } else {
        block.definesVariable = definesExprRef;
      }
    }
    if (statement.type === 'table-column-assign') {
      if (!block.definesTableColumn) {
        block.definesTableColumn = [
          getIdentifierString(statement.args[0]),
          getIdentifierString(statement.args[1]),
        ];
      }

      const tableName = getIdentifierString(statement.args[0]);
      const tableBlock = varNameToBlockMap.get(tableName);
      if (tableBlock) {
        addDependent(tableBlock.id, block.id);
      }
    }

    // replace assignments with expression ref assignments
    if (isAssignment(statement)) {
      const definesName = getDefinedName(statement);
      varNameToBlockMap.set(definesName, block);
      maybeReplaceIdentifier(statement.args[0]);
    } else if (statement.type !== 'categories') {
      // turn into assignment
      block.block.args[0] = {
        type: 'assign',
        args: [
          {
            type: 'def',
            args: [definesExprRef],
          },
          statement,
        ],
      };
    }

    varNameToBlockMap.set(definesExprRef, block);

    // TODO: copy and change instead of AST mutation
    const [, dependencies] = statementWithAbstractRefs(
      statement,
      varNameToBlockMap,
      toUserlandRef,
      maybeReplaceIdentifier
    );
    for (const dep of dependencies) {
      addDependent(dep, block.id);
    }
    return block;
  };
};

const blockWithAbstractNamesAndReferences = (
  varNameToBlockMap: VarNameToBlockMap,
  blockDependencies: BlockDependentsMap
) => {
  const toIdentifiedBlockWithAbstractNamesAndReferences =
    identifiedBlockWithAbstractNamesAndReferences(
      varNameToBlockMap,
      blockDependencies
    );
  return (block: ProgramBlock) => {
    if (block.type === 'identified-error') {
      return block;
    }
    return toIdentifiedBlockWithAbstractNamesAndReferences(block);
  };
};

interface ProgramWithAbstractNamesAndReferencesResult {
  program: Program;
  varNameToBlockMap: VarNameToBlockMap;
  blockDependents: BlockDependentsMap;
}

export const programWithAbstractNamesAndReferences = (
  program: Program
): ProgramWithAbstractNamesAndReferencesResult => {
  const varNameToBlockMap = new Map<string, ProgramBlock>();
  const blockDependents = new Map<string, string[]>();
  return {
    program: program.map(
      blockWithAbstractNamesAndReferences(varNameToBlockMap, blockDependents)
    ),
    varNameToBlockMap,
    blockDependents,
  };
};
