import { getDefined, getInstanceof } from '@decipad/utils';
import { AST } from '..';
import { refersToOtherColumnsByName } from './inference';
import { Column, ColumnLikeValue, Row, Scalar, Table, Value } from '../value';
import { mapWithPrevious } from '../interpreter/previous';
import { walkAst, getIdentifierString, isExpression } from '../utils';
import { Realm, evaluate } from '../interpreter';
import { shouldEvaluate } from './shouldEvaluate';
import { coerceTableColumnIndices } from './dimensionCoersion';
import { sortValue } from '../interpreter/sortValue';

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

const usesOrdinalReference = (expr: AST.Expression): boolean => {
  let result = false;
  walkAst(expr, (expr) => {
    if (expr.type === 'ref' && expr.args[0] === 'first') {
      result = true;
    }
  });
  return result;
};

export const evaluateTableColumn = async (
  realm: Realm,
  tableColumns: Map<string, AST.TableColumn | AST.TableColumnAssign>,
  column: AST.Expression,
  indexName: string,
  rowCount?: number
): Promise<ColumnLikeValue> => {
  if (
    refersToOtherColumnsByName(column, tableColumns) ||
    usesRecursion(column) ||
    usesOrdinalReference(column)
  ) {
    return evaluateTableColumnIteratively(
      realm,
      tableColumns,
      column,
      rowCount ?? 1
    );
  }

  // Evaluate the column as a whole
  return coerceTableColumnIndices(
    getDefined(column.inferredType),
    await evaluate(realm, column),
    indexName,
    rowCount
  );
};

export const evaluateTableColumnIteratively = async (
  realm: Realm,
  otherColumns: Map<string, AST.TableColumn | AST.TableColumnAssign>,
  column: AST.Expression,
  rowCount: number
): Promise<ColumnLikeValue> => {
  const scope = getDefined(column.scope);
  const cells = await mapWithPrevious(
    realm,
    otherColumns,
    async function* mapper() {
      for (let index = 0; index < rowCount; index++) {
        // Make other cells available

        // make ordinal references available
        scope.setValue('first', Scalar.fromValue(index === 0));
        // eslint-disable-next-line no-await-in-loop
        yield evaluate(realm, column);
      }
    }
  );

  return Column.fromValues(cells);
};

export const evaluateTable = async (
  realm: Realm,
  table: AST.Table
): Promise<Table> => {
  const tableColumns = new Map<string, AST.TableColumn>();
  const {
    args: [, ...items],
  } = table;

  const indexName = getDefined(getDefined(table.inferredType).indexName);

  const tableDef = table.args[0];
  let tableLength: number | undefined = tableDef.args[1];
  return realm.withPush(async () => {
    const addColumn = async (name: string, value: ColumnLikeValue) => {
      const valueCount = await value.rowCount();
      if (tableLength != null && valueCount !== tableLength) {
        throw new RuntimeError(
          `Error evaluating table column: expected length to be ${tableLength}`
        );
      }
      tableLength ??= valueCount;

  const columnValues: Array<[string, ColumnLikeValue]> = [];

  for (const item of items) {
    if (item.type === 'table-column') {
      const [def, column] = item.args;
      const colName = getIdentifierString(def);

      if (!shouldEvaluate(def)) {
        // Avoid differing type and value
        continue;
      }

      // eslint-disable-next-line no-await-in-loop
      const columnData = await evaluateTableColumn(
        realm,
        tableColumns,
        column,
        indexName,
        tableLength
      );

      columnValues.push([colName, columnData]);
      tableColumns.set(colName, item);
    } else {
      throw new Error('panic: unreachable');
    }
  }

  const tableType = getDefined(table.inferredType);
  return sortValue(tableType, Table.fromMapping(new Map(columnValues)))[1];
};

export const getProperty = (object: Value, property: string): Value => {
  if (object instanceof Row) {
    return object.getCell(property);
  } else {
    return getInstanceof(object, Table).getColumn(property);
  }
};
