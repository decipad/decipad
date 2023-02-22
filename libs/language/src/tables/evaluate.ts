import { getDefined } from '@decipad/utils';
import type { AST } from '..';
import { getCardinality } from '../dimtools/common';
import { evaluate, Realm } from '../interpreter';
import { ProgressivePrevious } from '../lazy/ProgressivePrevious';
import { build } from '../type';
import {
  getIdentifierString,
  getInstanceof,
  isExpression,
  walkAst,
} from '../utils';
import { ColumnLike, Row, Table, Value } from '../value';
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
  tableColumns: Map<string, ColumnLike>,
  column: AST.Expression,
  indexName: string,
  rowCount?: number
): Promise<ColumnLike> => {
  let type = realm.getTypeAt(column);
  if (type.cellType == null) {
    type = build.column(type, 'unknown', indexName);
  }

  try {
    const previouses: ProgressivePrevious[] = [];

    currentProgressivePrevious =
      getCardinality(type) === 2
        ? (initialValue: Value) => {
            const previous = new ProgressivePrevious(
              initialValue,
              rowCount ?? 1
            );
            previouses.push(previous);
            return previous;
          }
        : undefined;

    const column1 = await realm.stack.withPush(async () => {
      for (const [otherColName, otherCol] of tableColumns) {
        realm.stack.set(otherColName, otherCol);
      }

      // Evaluate the column as a whole
      return coerceTableColumnIndices(
        type,
        await evaluate(realm, column),
        indexName,
        rowCount
      );
    });

    for (const p of previouses) {
      p.makeReadyToMaterialize(column1);
    }

    return column1;
  } finally {
    currentProgressivePrevious = undefined;
  }
};

let currentProgressivePrevious:
  | undefined
  | ((initialValue: Value) => ProgressivePrevious);
export const getProgressivePrevious = (initialValue: Value) =>
  currentProgressivePrevious?.(initialValue);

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
