import { zip, getDefined, getInstanceof } from '@decipad/utils';
import { AST } from '..';
import { Context } from '../infer';
import { buildType as t, InferError, Type } from '../type';
import { getIdentifierString } from '../utils';
import { Realm } from '../interpreter';
import { Table, UnknownValue, Value } from '../value';
import { inferTableColumn } from './inference';
import { evaluateTableColumn } from './evaluate';
import { shouldEvaluate } from './shouldEvaluate';

export const inferColumnAssign = async (
  ctx: Context,
  assign: AST.TableColumnAssign
): Promise<Type> => {
  const scope = getDefined(assign.scope);
  if (!scope.isRoot()) {
    return t.impossible(InferError.forbiddenInsideFunction('table'));
  }

  const [tableNameAst, colNameAst, , sortOrder] = assign.args;
  const tableName = getIdentifierString(tableNameAst);
  const columnName = getIdentifierString(colNameAst);

  const table = await scope.get(tableName)?.inferredType?.isTable();

  if (table == null || table?.errorCause) {
    return table ?? t.impossible(InferError.missingVariable(tableName));
  }

  if (scope.has(columnName) && scope.get(columnName) !== assign) {
    return t.impossible(InferError.duplicateTableColumn(columnName));
  }

  const newColumnAtParentIndex =
    sortOrder ?? getDefined(table.columnNames).length;

  const newColumn = await inferTableColumn(ctx, {
    columnAst: assign,
    tableName,
  });

  if (newColumn.errorCause) {
    return newColumn;
  }

  return t.column(newColumn, tableName, newColumnAtParentIndex);
};

export async function evaluateColumnAssign(
  realm: Realm,
  assign: AST.TableColumnAssign
): Promise<Value> {
  const [tableNameAst, tableColAst, expAst] = assign.args;

  const tableName = getIdentifierString(tableNameAst);
  const columnName = getIdentifierString(tableColAst);

  if (!shouldEvaluate(realm, tableName, columnName)) {
    return UnknownValue;
  }

  const scope = getDefined(assign.scope);

  const table = getInstanceof(getDefined(scope.get(tableName)), Table);

  const columns = new Map(zip(table.columnNames, table.columns));

  const newColumn = await evaluateTableColumn(
    realm,
    columns,
    expAst,
    tableName,
    await table.tableRowCount()
  );

  return newColumn;
}
