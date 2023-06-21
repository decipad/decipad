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

const getDefinedName = (statement: AST.GenericAssignment): string => {
  if (statement.type === 'table-column-assign') {
    const [tableDef, columnDef] = statement.args;
    return [tableDef, columnDef].map(getIdentifierString).join('.');
  }
  const [def] = statement.args;
  return getIdentifierString(def);
};

const identifiedBlockWithAbstractNamesAndReferences = (
  varNameToBlockMap: VarNameToBlockMap,
  blockDependents: BlockDependentsMap
) => {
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
      console.log('definesName', definesName);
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
