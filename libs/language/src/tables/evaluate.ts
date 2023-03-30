import { getDefined } from '@decipad/utils';
import { AST } from '..';
import { refersToOtherColumnsByName } from './inference';
import { Column, ColumnLike, Row, Table, Value } from '../value';
import { mapWithPrevious } from '../interpreter/previous';
import {
  walkAst,
  getIdentifierString,
  isExpression,
  getInstanceof,
} from '../utils';
import { Realm, evaluate } from '../interpreter';
import { coerceTableColumnIndices } from './dimensionCoersion';
import { shouldEvaluate } from './shouldEvaluate';

const isRecursiveReference = (expr: AST.Expression) =>
  expr.type === 'function-call' &&
  getIdentifierString(expr.args[0]) === 'previous';

export const usesRecursion = (expr: AST.Expression) => {
  let result = false;

  walkAst(expr, (expr) => {
    if (isExpression(expr) && isRecursiveReference(expr)) {
      result = true;
    }
  });

  return result;
};

export const evaluateTableColumn = async (
  realm: Realm,
  tableName: string,
  tableColumns: Map<string, ColumnLike>,
  column: AST.Expression,
  indexName: string,
  rowCount?: number
): Promise<ColumnLike> => {
  if (
    refersToOtherColumnsByName(column, tableColumns) ||
    usesRecursion(column)
  ) {
    const col = await evaluateTableColumnIteratively(
      realm,
      tableColumns,
      tableName,
      column,
      rowCount ?? 1
    );
    return col;
  }

  // Evaluate the column as a whole
  return coerceTableColumnIndices(
    realm.getTypeAt(column),
    await evaluate(realm, column),
    indexName,
    rowCount
  );
};

export const findGreatestOffsets = (node: AST.Expression) => {
  const offsets: number[] = [];

  walkAst(node, (node) => {
    if (node.type !== 'function-call') return;
    const [funcRef, args] = node.args;
    if (funcRef.args[0] !== '#') return;
    const [_, index] = args.args;
    if (index.type !== 'literal' || index.args[0] !== 'number')
      throw new Error('Relative indexing requires a literal number.');

    const n = index.args[1];

    offsets.push(n.valueOf());
  });

  const lowest = Math.abs(
    offsets.reduce((l, n) => {
      return n < l ? n : l;
    }, 0)
  );

  const highest = offsets.reduce((h, n) => {
    return n > h ? n : h;
  }, 0);
  return [lowest, highest];
};

export const evaluateTableColumnIteratively = async (
  realm: Realm,
  otherColumns: Map<string, ColumnLike>,
  tableName: string,
  column: AST.Expression,
  rowCount: number
): Promise<ColumnLike> => {
  const [startOffset, endOffset] = findGreatestOffsets(column);

  return realm.stack.withPush(async () => {
    const cells = await mapWithPrevious(realm, async function* mapper() {
      for (let index = 0; index < rowCount; index++) {
        // Make other cells available
        for (const [otherColName, otherCol] of otherColumns) {
          realm.stack.set(otherColName, otherCol.atIndex(index));
        }
        realm.columnAssignContext = {
          tableName,
          index,
          staticValues: [],
        };
        // eslint-disable-next-line no-await-in-loop
        yield evaluate(realm, column);
      }
    });

    return Column.fromValuesWithOffset(cells, startOffset);
  });
};

export const evaluateTable = async (
  realm: Realm,
  table: AST.Table
): Promise<Table> => {
  const tableColumns = new Map<string, ColumnLike>();
  const {
    args: [tName, ...items],
  } = table;

  const tableName = getIdentifierString(tName);
  const indexName = getDefined(realm.getTypeAt(table).indexName);

  realm.stack.createNamespace(tableName, 'function');

  let tableLength: number | undefined;
  return realm.stack.withPush(async () => {
    const addColumn = (name: string, value: ColumnLike) => {
      tableLength ??= value.rowCount;

      tableColumns.set(name, value);
      realm.stack.setNamespaced(
        [tableName, name],
        value,
        'function',
        realm.statementId
      );
    };

    for (const item of items) {
      if (item.type === 'table-column') {
        const [def, column] = item.args;
        const colName = getIdentifierString(def);

        if (!shouldEvaluate(realm, tableName, colName)) {
          // Avoid differing type and value
          continue;
        }

        // eslint-disable-next-line no-await-in-loop
        const columnData = await evaluateTableColumn(
          realm,
          tableName,
          tableColumns,
          column,
          indexName,
          tableLength
        );

        addColumn(colName, columnData);
      } else if (item.type === 'table-spread') {
        throw new Error('unreachable retired feature');
      } else {
        throw new Error('panic: unreachable');
      }
    }

    return getInstanceof(
      getDefined(realm.stack.get(tableName, 'function')),
      Table
    );
  });
};

export const getProperty = (object: Value, property: string): Value => {
  if (object instanceof Row) {
    return object.getCell(property);
  } else {
    return getInstanceof(object, Table).getColumn(property);
  }
};
