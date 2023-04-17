import { getDefined } from '@decipad/utils';
import { AST } from '..';
import { refersToOtherColumnsByName } from './inference';
import { Column, ColumnLikeValue, Row, Table, Value } from '../value';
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
import pSeries from 'p-series';

const isRecursiveReference = (expr: AST.Expression) =>
  expr.type === 'function-call' &&
  getIdentifierString(expr.args[0]) === 'previous';

export const usesRecursion = (expr: AST.Expression, name: string) => {
  let result = false;

  walkAst(expr, (expr) => {
    if (isExpression(expr) && isRecursiveReference(expr)) {
      result = true;
    }
    if (expr.type === 'ref' && expr.args[0] === name) {
      result = true;
    }
  });

  return result;
};

export const evaluateTableColumn = async ({
  realm,
  tableName,
  tableColumns,
  columnAssign,
  rowCount,
}: {
  realm: Realm;
  tableName: string;
  tableColumns: Map<string, ColumnLikeValue>;
  columnAssign: AST.TableColumnAssign | AST.TableColumn;
  rowCount?: number;
}): Promise<ColumnLikeValue> => {
  const args =
    columnAssign.type === 'table-column'
      ? columnAssign.args
      : (columnAssign.args.slice(1) as [AST.ColDef, AST.Expression]);

  const columnName = args[0].args[0];
  const column = args[1];

  if (
    refersToOtherColumnsByName(column, tableColumns) ||
    usesRecursion(column, columnName)
  ) {
    const col = await evaluateTableColumnIteratively({
      realm,
      columnName,
      otherColumns: tableColumns,
      tableName,
      column,
      rowCount: rowCount ?? 1,
    });
    return col;
  }

  // Evaluate the column as a whole
  return coerceTableColumnIndices(
    realm.getTypeAt(column),
    await evaluate(realm, column),
    tableName,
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

export const evaluateTableColumnIteratively = async ({
  columnName,
  realm,
  otherColumns,
  tableName,
  column,
  rowCount,
}: {
  columnName: string;
  realm: Realm;
  otherColumns: Map<string, ColumnLikeValue>;
  tableName: string;
  column: AST.Expression;
  rowCount: number;
}): Promise<ColumnLikeValue> => {
  const [startOffset] = findGreatestOffsets(column);

  let evaledStaticItems: Value[] = [];
  if (column.type === 'column-formula') {
    const [, staticItems] = column.args;
    evaledStaticItems = await pSeries(
      staticItems.args[0].args.map((v) => () => evaluate(realm, v))
    );
  }

  return realm.stack.withPush(async () => {
    const cells = await mapWithPrevious(
      realm,
      async function* mapper() {
        // TODO if there's an offset check for previous and eval accordingly
        // May be able to use Table.columns[i].getData() where columns is ColumnLike[]
        const table = realm.stack.get(tableName) as any as Table;
        console.log(table.columns[1]);

        for (let index = 0; index < rowCount; index++) {
          // Make other cells available
          for (const [otherColName, otherCol] of otherColumns) {
            realm.stack.set(otherColName, otherCol.atIndex(index));
          }
          realm.columnAssignContext = {
            tableName,
            columnName,
            index,
          };
          // eslint-disable-next-line no-await-in-loop
          yield evaluate(realm, column);
        }
      },
      evaledStaticItems.slice(0, startOffset)
    );

    return Column.fromValuesWithOffset(cells, startOffset);
  });
};

export const evaluateTable = async (
  realm: Realm,
  table: AST.Table
): Promise<Table> => {
  const tableColumns = new Map<string, ColumnLikeValue>();
  const {
    args: [tName, ...items],
  } = table;

  const tableName = getIdentifierString(tName);

  realm.stack.createNamespace(tableName, 'function');

  let tableLength: number | undefined;
  return realm.withPush(async () => {
    const addColumn = (name: string, value: ColumnLikeValue) => {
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
        const [def] = item.args;
        const colName = getIdentifierString(def);

        if (!shouldEvaluate(realm, tableName, colName)) {
          // Avoid differing type and value
          continue;
        }

        // eslint-disable-next-line no-await-in-loop
        const columnData = await evaluateTableColumn({
          realm,
          tableName,
          tableColumns,
          columnAssign: item,
          rowCount: tableLength,
        });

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
