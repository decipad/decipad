import { getDefined } from '@decipad/utils';

import type { AST } from '..';
import { Type, build as t, InferError } from '../type';
import { getIdentifierString, walkAst } from '../utils';
import { inferExpression, linkToAST } from '../infer';
import { Context, pushStackAndPrevious } from '../infer/context';
import { coerceTableColumnTypeIndices } from './dimensionCoersion';

const getIndexName = (table: AST.Table) => {
  const [tName, ...items] = table.args;
  const spread = items.find((col) => col.type === 'table-spread');
  if (spread) {
    // If the table doesn't exist or isn't a table, this is dealt with in inferTable
    return getIdentifierString(spread.args[0]);
  }

  return getIdentifierString(tName);
};

export const inferTable = async (ctx: Context, table: AST.Table) => {
  if (!ctx.stack.isInGlobalScope) {
    return t.impossible(InferError.forbiddenInsideFunction('table'));
  }

  const tableName = getIdentifierString(table.args[0]);
  if (ctx.stack.has(tableName, 'function')) {
    return t.impossible(InferError.duplicatedName(tableName));
  }

  const indexName = getIndexName(table);

  return pushStackAndPrevious(ctx, async () => {
    ctx.stack.createNamespace(indexName, 'function');

    for (const tableItem of table.args.slice(1)) {
      if (tableItem.type === 'table-column') {
        // eslint-disable-next-line no-await-in-loop
        const type = await inferTableColumn(ctx, {
          indexName,
          columnAst: tableItem,
          columnName: getIdentifierString(tableItem.args[0]),
        });

        // Bail on error
        if (type.errorCause) return type;
      } else if (tableItem.type === 'table-spread') {
        return t.impossible(InferError.retiredFeature('table-spread'));
      } else {
        throw new Error('panic: unreachable');
      }
    }

    return getDefined(ctx.stack.get(indexName, 'function'));
  });
};

export async function inferTableColumn(
  ctx: Context,
  {
    columnAst,
    indexName,
    columnName,
  }: {
    columnAst: AST.TableColumnAssign | AST.TableColumn;
    indexName: string;
    columnName: string;
  }
): Promise<Type> {
  ctx.stack.createNamespace(indexName, 'function');
  const otherColumns = getDefined(
    ctx.stack.getNamespace(indexName, 'function')
  );

  const exp: AST.Expression =
    columnAst.type === 'table-column' ? columnAst.args[1] : columnAst.args[2];

  const type = refersToOtherColumnsByName(exp, otherColumns)
    ? await inferTableColumnPerCell(ctx, otherColumns, exp)
    : coerceTableColumnTypeIndices(await inferExpression(ctx, exp), indexName);

  linkToAST(ctx, columnAst, type);

  ctx.stack.setNamespaced([indexName, columnName], type, 'function');

  return type;
}

export async function inferTableColumnPerCell(
  ctx: Context,
  otherColumns: Map<string, Type>,
  columnAst: AST.Expression
) {
  return pushStackAndPrevious(ctx, async () => {
    // Make other cells in this row available
    for (const [otherColumnName, otherColumn] of otherColumns.entries()) {
      ctx.stack.set(otherColumnName, otherColumn);
    }

    return inferExpression(ctx, columnAst);
  });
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
