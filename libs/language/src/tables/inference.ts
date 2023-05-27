import { getDefined, unzip, produce } from '@decipad/utils';
import type { AST } from '..';
import { Type, buildType as t, InferError, buildType } from '../type';
import { getIdentifierString, walkAst } from '../utils';
import { inferExpression, linkToAST } from '../infer';
import { Context } from '../infer/context';
import { coerceTableColumnTypeIndices } from './dimensionCoersion';
import { sortType } from '../infer/sortType';

export const inferTable = async (ctx: Context, table: AST.Table) => {
  const scope = getDefined(table.scope);
  if (scope.isRoot()) {
    return t.impossible(InferError.forbiddenInsideFunction('table'));
  }

  const tableDef = table.args[0];
  const tableName = getIdentifierString(tableDef);
  if (scope.has(tableName) && scope.get(tableName) !== table) {
    return t.impossible(InferError.duplicatedName(tableName));
  }

  const columns = await Promise.all(
    table.args.slice(1).map(async (tableItem): Promise<[Type, string]> => {
      if (tableItem.type === 'table-column') {
        const columnName = getIdentifierString(tableItem.args[0]);
        // eslint-disable-next-line no-await-in-loop
        return [
          await inferTableColumn(ctx, {
            tableName,
            columnAst: tableItem,
          }),
          columnName,
        ];
      } else {
        throw new Error('panic: unreachable');
      }
    })
  );

  const [columnTypes, columnNames] = unzip(columns);

  const [, rowCount] = tableDef.args;
  return sortType(
    buildType.table({
      indexName: tableName,
      columnNames,
      columnTypes,
      rowCount,
    })
  );
};

export async function inferTableColumn(
  ctx: Context,
  {
    columnAst,
    tableName,
  }: {
    columnAst: AST.TableColumnAssign | AST.TableColumn;
    tableName: string;
  }
): Promise<Type> {
  const scope = getDefined(columnAst.scope);
  const otherColumns = scope.getAllWithNoRecursion();

  const exp: AST.Expression =
    columnAst.type === 'table-column' ? columnAst.args[1] : columnAst.args[2];

  let type = await (async () => {
    if (refersToOtherColumnsByName(exp, otherColumns)) {
      return inferTableColumnPerCell(ctx, exp);
    } else {
      return coerceTableColumnTypeIndices(
        await inferExpression(ctx, exp),
        tableName
      );
    }
  })();

  if (columnAst.type === 'table-column-assign') {
    type = produce(type, (t) => {
      t.atParentIndex ??= columnAst.args[3] ?? null;
    });
  }

  linkToAST(columnAst, type);
  return type;
}

export async function inferTableColumnPerCell(
  ctx: Context,
  columnAst: AST.Expression
) {
  return inferExpression(ctx, columnAst);
}

export function refersToOtherColumnsByName(
  expr: AST.Expression,
  columns: Map<string, unknown>
) {
  let isReferringToOtherColumnByName = false;

  walkAst(expr, (node) => {
    if (node.type === 'ref') {
      const name = getIdentifierString(node);

      if (columns.has(name)) {
        isReferringToOtherColumnByName = true;
      }
    }
  });

  return isReferringToOtherColumnByName;
}
