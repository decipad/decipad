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
  varNameToBlockMap: Map<string, string>,
  blockDependents: Map<string, string[]>
) => {
  const maybeReplaceIdentifier = (identifier: AST.Identifier): boolean => {
    const name = getIdentifierString(identifier);
    const blockId = varNameToBlockMap.get(name);
    if (blockId) {
      identifier.args[0] = getExprRef(blockId);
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
      const tableBlockId = varNameToBlockMap.get(tableName);
      if (tableBlockId) {
        addDependent(tableBlockId, block.id);
      }
    }

    // replace assignments with expression ref assignments
    if (isAssignment(statement)) {
      const definesName = getDefinedName(statement);
      varNameToBlockMap.set(definesName, block.id);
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

    varNameToBlockMap.set(definesExprRef, block.id);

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
  varNameToBlockMap: Map<string, string>,
  blockDependencies: Map<string, string[]>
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
  const varNameToBlockMap = new Map<string, string>();
  const blockDependents = new Map<string, string[]>();
  return {
    program: program.map(
      blockWithAbstractNamesAndReferences(varNameToBlockMap, blockDependents)
    ),
    varNameToBlockMap,
    blockDependents,
  };
};
