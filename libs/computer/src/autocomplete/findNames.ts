import { AST, AutocompleteName, serializeType } from '@decipad/language';
import { getDefinedSymbol, getIdentifierString } from '../utils';
import { getExprRef, isExprRef } from '../exprRefs';
import type { Computer } from '..';

/** Finds names accessible `inBlockId`. `isLocal` is adjusted if we're talking about local variables, and so is the column name if we're in a table (IE we don't need TableName.ColumnName) */
function* findAbstractNames(
  computer: Computer,
  program: AST.Block[],
  ignoreNames: Set<string>,
  inBlockId?: string
): Iterable<AutocompleteName> {
  const seenSymbols = new Set<string>();

  const translateTableName = (name: string): string => {
    const tableBlock = computer.latestVarNameToBlockMap.get(name);
    return (tableBlock && tableBlock.definesVariable) ?? name;
  };

  const [_ownTableName, ownVariableName] =
    computer.computationRealm.inferContext.stack.getNsNameFromId(
      getExprRef(inBlockId ?? '')
    ) ?? [];

  const ownTableName = _ownTableName && translateTableName(_ownTableName);

  const tableIdsByName = new Map<string, string>(
    program.flatMap((b) => {
      if (b.args[0]?.type === 'table') {
        const tName = getIdentifierString(b.args[0].args[0]);
        return [[translateTableName(tName), b.id]];
      } else {
        return [];
      }
    })
  );

  for (const block of program) {
    for (const statement of block.args) {
      const symbol = getSymbolOrColumn(statement);
      const type = statement.inferredType;

      if (
        !symbol ||
        seenSymbols.has(symbol) ||
        ignoreNames.has(symbol) ||
        !type ||
        block.id === inBlockId
      ) {
        continue;
      }

      if (statement.type === 'assign') {
        yield {
          kind: 'variable',
          type: serializeType(type),
          name: statement.args[0].args[0],
          blockId: block.id,
        };
      }

      if (statement.type === 'table') {
        const [tName, ...colItems] = statement.args;

        yield {
          kind: 'variable',
          type: serializeType(type),
          name: tName.args[0],
          blockId: block.id,
        };

        for (const col of colItems) {
          const colType = col.inferredType;

          if (colType) {
            const tableName = translateTableName(
              getIdentifierString(statement.args[0])
            );
            const columnName = col.args[0].args[0];
            const isLocal = ownTableName === tableName;
            const name = isLocal ? columnName : `${tableName}.${columnName}`;
            yield {
              kind: 'column',
              type: serializeType(colType),
              name,
              inTable: tableName,
              isLocal,
              blockId: undefined, // don't want to get into smart refs with text code tables
              columnId: undefined, // unknown because in text form not all columns have ids
            };
          }
        }
      } else if (statement.type === 'table-column-assign') {
        const tableName = translateTableName(
          getIdentifierString(statement.args[0])
        );
        const columnName = statement.args[1].args[0];
        const isLocal = ownTableName === tableName;

        if (
          (ownTableName === tableName && ownVariableName === columnName) ||
          !tableIdsByName.has(tableName)
        ) {
          continue;
        }

        const name = isLocal ? columnName : `${tableName}.${columnName}`;
        const columnBlock = computer.latestVarNameToBlockMap.get(name);
        const blockId = columnBlock?.id ?? tableIdsByName.get(tableName);

        yield {
          kind: 'column',
          type: serializeType(type),
          name,
          blockId,
          columnId: block.id,
          inTable: tableName,
          isLocal,
        };
      } else if (statement.type === 'function-definition') {
        yield {
          kind: 'function',
          type: serializeType(type),
          name: statement.args[0].args[0],
          blockId: block.id,
        };
      }
    }
  }
}

const getSymbolOrColumn = (stat: AST.Statement) => {
  const symbol = getDefinedSymbol(stat);

  if (symbol && stat.type === 'table-column-assign') {
    return `${symbol}.${stat.args[1].args[0]}`;
  } else {
    return symbol;
  }
};

export function* findNames(
  computer: Computer,
  program: AST.Block[],
  ignoreNames: Set<string>,
  inBlockId?: string
): Iterable<AutocompleteName> {
  for (const abstractName of findAbstractNames(
    computer,
    program,
    ignoreNames,
    inBlockId
  )) {
    const { name } = abstractName;
    const block = computer.latestVarNameToBlockMap.get(name);
    const userName =
      block && block.definesVariable ? block.definesVariable : name;
    if (!isExprRef(userName)) {
      yield {
        ...abstractName,
        name: userName,
      };
    }
  }
}
