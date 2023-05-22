import { getDefined, getInstanceof } from '@decipad/utils';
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

  const [tableNameAst, colNameAst] = assign.args;
  const tableName = getIdentifierString(tableNameAst);
  const columnName = getIdentifierString(colNameAst);

  const table = await scope.get(tableName)?.inferredType?.isTable();

  if (table == null || table?.errorCause) {
    return table ?? t.impossible(InferError.missingVariable(tableName));
  }

  if (scope.has(columnName) && scope.get(columnName) !== assign) {
    return t.impossible(InferError.duplicateTableColumn(columnName));
  }

  const newColumnAtParentIndex = getDefined(table.columnNames).length;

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

  if (!shouldEvaluate(tableColAst)) {
    return UnknownValue;
  }

  const parentScope = getDefined(assign.scope?.parent);

  const tableNode = getDefined(parentScope.get(tableName));
  const table = getInstanceof(tableNode.value, Table);

  const tableScope = getDefined(assign.scope);

  const columns = new Map(
    Array.from(tableScope.getAllWithNoRecursion().entries()).filter(
      ([, node]) =>
        node.type === 'table-column' || node.type === 'table-column-assign'
    ) as Array<[string, AST.TableColumn | AST.TableColumnAssign]>
  );

  const newColumn = await evaluateTableColumn(
    realm,
    columns,
    expAst,
    tableName,
    await table.tableRowCount()
  );

  return newColumn;
}
