import {
  mutateAst,
  isIdentifier,
  isExpression,
  AST,
  decilang,
  walkAst,
} from '@decipad/language';
import { memoizePrimitive } from '@decipad/utils';
import produce from 'immer';
import { Program, ProgramBlock } from '../types';
import {
  collectColumnNames,
  getDefinedSymbol,
  getIdentifierString,
} from '../utils';
import { removeLegacyTableColumnReferences } from './makeNamesFromIdsTechDebt';
import { assertIsExprRef, getExprRef, isExprRef } from '.';

/**
 * Takes exprRef_xxxx references and replaces them with variable names
 */
export const replaceExprRefsWithPrettyRefs = (
  program: Program
): [Program, Set<string>] => {
  // 1 + MyVarName --->  1 + exprRef_MyVarName_id
  const allIds = turnIntoSmartRefs(program);

  // 1 + 1  --->  exprRef_1234 = 1 + 1
  const autoAssigned = plainExpressionsToAssignments(allIds);

  // TODO -- make sure nobody refers to exprRef_columnID but actually means the whole column!
  // Then delete this
  const noLegacyTableColumnReferences =
    removeLegacyTableColumnReferences(autoAssigned);

  // Col1 = 1; Table1.Col1 = 2 ---> Col1 = 1; Table1.Col1_1 = 2
  const [unambiguousColumns, disambiguatedColumnNames] = disambiguateColumns(
    noLegacyTableColumnReferences
  );

  // MyVar = 1 + exprRef_4567  --->  MyVar = 1 + TheVariableName
  // exprRef_1234 = 1  --->  Value_1 = 1
  // exprRef_Table_Column_ID  --->  Table.Column
  const [renamed, generatedNames] =
    replaceAllBlockIdReferences(unambiguousColumns);

  return [renamed, new Set([...generatedNames, ...disambiguatedColumnNames])];
};

const turnIntoSmartRefs = produce((program: Program) => {
  const allVarNamesById = new Map<string, string>();
  const allIdsByVarName = new Map<string, string>();

  // collect all the variable names
  for (const block of program)
    if (block.block) {
      const sym = getDefinedSymbol(block.block?.args[0], false);

      if (sym) {
        allVarNamesById.set(block.id, sym);
        allIdsByVarName.set(sym, block.id);
      }
    }

  const allColumns = collectColumnNames(program);
  const allColumnsByTableName = new Map<string, string[]>();
  for (const { tableName, columnName } of allColumns) {
    const columns = allColumnsByTableName.get(tableName) || [];
    columns.push(columnName);
    allColumnsByTableName.set(tableName, columns);
  }

  // find all their references and replace them unless they can be construed as a column name
  for (const block of program)
    if (block.block) {
      const stat = block.block.args[0];
      const tableName =
        stat.type === 'table' || stat.type === 'table-column-assign'
          ? getIdentifierString(stat.args[0])
          : null;
      const tablesColumns =
        (tableName != null ? allColumnsByTableName.get(tableName) : null) ?? [];

      walkAst(block.block, (thing) => {
        const name = thing.type === 'ref' ? thing.args[0] : null;
        if (name != null && !isExprRef(name) && !tablesColumns.includes(name)) {
          const id = allIdsByVarName.get(name);
          if (id) {
            thing.args[0] = getExprRef(id);
          }
        }
      });
    }
});

/** Make sure every non-assignment is an assignment to a block ID */
function plainExpressionsToAssignments(program: Program) {
  return program.map(
    produce<ProgramBlock>((block) => {
      if (block.type === 'identified-block') {
        const stats = block.block.args;
        const exprRef = getExprRef(block.id);

        if (isExpression(stats[0])) {
          // 1 + 1 --> Value_1 = 1 + 1
          stats[0] = decilang<AST.Assign>`${{ name: exprRef }} = ${stats[0]}`;
        } else if (
          stats[0].type === 'assign' &&
          !getIdentifierString(stats[0].args[0]).trim()
        ) {
          // Empty var names
          stats[0].args[0].args[0] = exprRef;
        }
      }
    })
  );
}

/** Make sure we have no column names that can be mixed up with variables.
 *
 * For instance
 *
 * VarName = ...
 * TableName.VarName = ...
 *
 * Becomes
 *
 * VarName_1 = ...
 * TableName.VarName = ...
 * */
function disambiguateColumns(program: Program): [Program, string[]] {
  const allColumns = collectColumnNames(program);
  const allVarNames = program.flatMap((block) => {
    const stat = block.block?.args[0];
    return (stat && getDefinedSymbol(stat, false)) || [];
  });

  const renames = new Map<string, string>();

  for (const { columnName: potentialConflict } of allColumns) {
    if (allVarNames.includes(potentialConflict)) {
      const renamed = tryVarNames(
        potentialConflict,
        (name) => !allVarNames.includes(name)
      );
      renames.set(potentialConflict, renamed);
    }
  }

  if (!renames.size) return [program, []];

  // If these names are referred to, in text, and in a table, we're in trouble
  walkAst(program, (thing) => {
    if (
      isIdentifier(thing) &&
      thing.type === 'ref' &&
      renames.has(thing.args[0])
    ) {
      const varName = getIdentifierString(thing);
      renames.delete(varName);
    }
  });

  const newProgram = produce(program, (program) => {
    for (const block of program) {
      const stat = block.block?.args[0];

      const identifier =
        stat && isIdentifier(stat?.args[0]) ? stat.args[0] : null;

      if (identifier != null) {
        const rename = renames.get(getIdentifierString(identifier));
        if (rename != null) {
          identifier.args[0] = rename;
        }
      }
    }
  });

  return [newProgram, [...renames.values()]];
}

/** exprRef_block_1 ---> VarNameAtBlock1 */
function replaceAllBlockIdReferences(program: Program): [Program, Set<string>] {
  const genVarName = makeVarNameLookup(program);

  const generatedNames = new Set<string>();
  const newProgram = program.map(
    produce((block) => {
      if (block.type === 'identified-block') {
        mutateAst(block.block, (thing) => {
          if (isIdentifier(thing)) {
            const varName = getIdentifierString(thing);
            if (isExprRef(varName)) {
              const { newName, wasGenerated } = genVarName(varName);
              thing.args[0] = newName;
              if (wasGenerated) {
                generatedNames.add(thing.args[0]);
              }
            }
          } else if (thing.type === 'property-access') {
            const [, column] = thing.args;
            if (isExprRef(column)) {
              const { newName, wasGenerated } = genVarName(column);
              thing.args[1] = newName;
              if (wasGenerated) {
                generatedNames.add(thing.args[1]);
              }
            }
          }

          return thing;
        });
      }
    })
  );

  return [newProgram, generatedNames];
}

const makeVarNameLookup = (program: Program) => {
  const [idsToPretty, prettyToIds] = gatherAllVarNames(program);

  return memoizePrimitive((asBlockRef: string) => {
    assertIsExprRef(asBlockRef);

    // First, attempt to use the variable's non-ambiguous name
    const prettyName = idsToPretty.get(asBlockRef);
    if (prettyName && prettyToIds.has(prettyName)) {
      return { newName: prettyName, wasGenerated: false };
    }

    // Generate a new name that's non-ambiguous
    const newName = tryVarNames(prettyName, (name) => !prettyToIds.has(name));

    prettyToIds.set(newName, asBlockRef);

    return { newName, wasGenerated: true };
  });
};

/** Try original, original_1, original_2, etc. */
const tryVarNames = (
  original: string | undefined,
  isNameGood: (name: string) => boolean
) => {
  if (original && isNameGood(original)) {
    return original;
  }

  let i = 1;
  let proposal;
  const prefix = original ? `${original.replace(/_+\d*$/, '')}_` : 'Value_';
  do {
    proposal = `${prefix}${i}`;
    i++;
  } while (!isNameGood(proposal));

  return proposal;
};

function gatherAllVarNames(program: Program) {
  const idsToPretty = new Map<string, string>();
  const prettyToIds = new Map<string, string>();

  program.map(
    produce((block: ProgramBlock) => {
      if (block.type === 'identified-block') {
        const exprRef = getExprRef(block.id);
        let symbol =
          getDefinedColumn(block.block.args[0] ?? { type: 'noop', args: [] }) ??
          getDefinedSymbol(
            block.block.args[0] ?? { type: 'noop', args: [] },
            false
          ) ??
          '';

        if (isExprRef(symbol)) {
          symbol = '';
        }

        if (symbol) {
          prettyToIds.set(symbol, exprRef);
        }
        idsToPretty.set(exprRef, symbol);
      }
    })
  );

  return [idsToPretty, prettyToIds] as const;
}

function getDefinedColumn(arg0: AST.Statement) {
  switch (arg0.type) {
    case 'table-column-assign':
      return arg0.args[1].args[0];
  }
  return undefined;
}
