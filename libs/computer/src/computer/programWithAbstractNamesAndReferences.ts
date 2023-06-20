import { AST, isAssignment, walkAst } from '@decipad/language';
import {
  getExprRef,
  type IdentifiedBlock,
  type Program,
  type ProgramBlock,
} from '..';
import { getIdentifierString } from '../utils';

const getDefinedName = (statement: AST.GenericAssignment): string => {
  if (statement.type === 'table-column-assign') {
    const [tableDef, columnDef] = statement.args;
    return [tableDef, columnDef].map(getIdentifierString).join('.');
  }
  const [def] = statement.args;
  return getIdentifierString(def);
};

const identifiedBlockWithAbstractNamesAndReferences = (
  varNameToBlockMap: Map<string, string>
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

  return (block: IdentifiedBlock): IdentifiedBlock => {
    if (block.block.args.length !== 1) {
      throw new Error(
        `Unexpected block args length: ${block.block.args.length}. Expected 1.`
      );
    }
    const [statement] = block.block.args;
    const definesExprRef = getExprRef(block.id);
    if (isAssignment(statement)) {
      const definesName = getDefinedName(statement);
      varNameToBlockMap.set(definesName, block.id);
      maybeReplaceIdentifier(statement.args[0]);
      if (statement.type === 'table-column-assign') {
        statement.args[1].args[0] = definesExprRef;
      }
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

    if (!block.definesVariable && statement.type !== 'table-column-assign') {
      block.definesVariable = definesExprRef;
    }
    if (statement.type === 'table-column-assign' && !block.definesTableColumn) {
      block.definesTableColumn = [
        getIdentifierString(statement.args[0]),
        definesExprRef,
      ];
    }
    varNameToBlockMap.set(definesExprRef, block.id);

    walkAst(statement, (node) => {
      switch (node.type) {
        case 'ref':
          maybeReplaceIdentifier(node);
          break;
        case 'property-access': {
          const [expr, colRef] = node.args;
          if (expr.type === 'ref') {
            const colFullRef = [expr, colRef]
              .map(getIdentifierString)
              .join('.');
            const colBlock = varNameToBlockMap.get(colFullRef);
            if (colBlock) {
              Object.assign(node, {
                type: 'ref',
                args: [getExprRef(colBlock)],
              });
            }
          }
        }
      }
    });
    return block;
  };
};

const blockWithAbstractNamesAndReferences = (
  varNameToBlockMap: Map<string, string>
) => {
  const toIdentifiedBlockWithAbstractNamesAndReferences =
    identifiedBlockWithAbstractNamesAndReferences(varNameToBlockMap);
  return (block: ProgramBlock) => {
    if (block.type === 'identified-error') {
      return block;
    }
    return toIdentifiedBlockWithAbstractNamesAndReferences(block);
  };
};

export const programWithAbstractNamesAndReferences = (
  program: Program
): Program => {
  const varNameToBlockMap = new Map<string, string>();
  return program.map(blockWithAbstractNamesAndReferences(varNameToBlockMap));
};
