/* eslint-disable no-await-in-loop */
import { getDefined } from '@decipad/utils';
import pSeries from 'p-series';
import { AST } from '..';
import { refersToOtherColumnsByName } from './inference';
import { Column, ColumnLikeValue, Row, Table, Value } from '../value';
import { CURRENT_COLUMN_SYMBOL } from '../interpreter/consts';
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

  console.log('usesRecursion', result);

  return result;
};

export const evaluateTableColumn = async (
  columnName: string,
  realm: Realm,
  tableColumns: Map<string, ColumnLikeValue>,
  column: AST.Expression,
  indexName: string,
  rowCount?: number
): Promise<ColumnLikeValue> => {
  console.log('evaluateTableColumn', columnName);
  if (
    refersToOtherColumnsByName(column, tableColumns) ||
    usesRecursion(column)
  ) {
    return evaluateTableColumnIteratively(
      columnName,
      realm,
      tableColumns,
      column,
      rowCount
    );
  }

  console.log('NOT');

  // Evaluate the column as a whole
  return coerceTableColumnIndices(
    realm.getTypeAt(column),
    await evaluate(realm, column),
    indexName,
    rowCount
  );
};

type ColumnNameAndValue = [string | symbol, Value];

const columnNameAndValues = async (
  [colName, colValue]: [string | symbol, ColumnLikeValue],
  row: number
): Promise<ColumnNameAndValue | undefined> => {
  if (colName !== CURRENT_COLUMN_SYMBOL) {
    return [colName, (await colValue.atIndex(row)) as Value];
  }
  return undefined;
};

export const evaluateTableColumnIteratively = (
  colName: string,
  realm: Realm,
  otherColumns: Map<string | symbol, ColumnLikeValue>,
  column: AST.Expression,
  rowCount = 1
): ColumnLikeValue => {
  console.log(`>>>>>> evaluateTableColumnIteratively ${colName}`);
  return Column.fromGenerator(() =>
    realm.withPushGen(async function* generateColumn() {
      console.log(`>>>>>> evaluateTableColumnIteratively gen ${colName}`);
      const savedPreviousRow = realm.previousRow;

      for (let index = 0; index < rowCount; index++) {
        const otherColumnValues = (
          await pSeries(
            Array.from(otherColumns.entries()).map(
              (col) => async () => columnNameAndValues(col, index)
            )
          )
        ).filter(Boolean) as ColumnNameAndValue[];
        for (const [otherColumnName, otherColumnValue] of otherColumnValues) {
          realm.stack.set(otherColumnName as string, otherColumnValue);
        }
        const value = await evaluate(realm, column);
        const previousRow = new Map(otherColumnValues);
        previousRow.set(CURRENT_COLUMN_SYMBOL, value);
        realm.previousRow = previousRow;

        yield value;
      }

      realm.previousRow = savedPreviousRow;
      console.log(`<<<<<<< evaluateTableColumnIteratively${colName}`);
    })
  );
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
  const indexName = getDefined(realm.getTypeAt(table).indexName);

  realm.stack.createNamespace(tableName, 'function');

  let tableLength: number | undefined;
  return realm.withPush(async () => {
    const addColumn = async (name: string, value: ColumnLikeValue) => {
      tableLength ??= await value.rowCount();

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
        console.log('>>>>>> processing column ', colName);

        if (!shouldEvaluate(realm, tableName, colName)) {
          // Avoid differing type and value
          continue;
        }

        // eslint-disable-next-line no-await-in-loop
        const columnData = await evaluateTableColumn(
          colName,
          realm,
          new Map(tableColumns),
          column,
          indexName,
          tableLength
        );

        // eslint-disable-next-line no-await-in-loop
        await addColumn(colName, columnData);
        console.log('<<<<<<< done processing column ', colName);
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
