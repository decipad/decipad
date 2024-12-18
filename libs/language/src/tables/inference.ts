import { getDefined } from '@decipad/utils';
// eslint-disable-next-line no-restricted-imports
import type { Type } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { Value, buildType } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import type { AST } from '@decipad/language-interfaces';
// eslint-disable-next-line no-restricted-imports
import { getIdentifierString } from '@decipad/language-utils';
import { inferExpression, linkToAST } from '../infer';
import { coerceTableColumnTypeIndices } from './dimensionCoersion';
import { sortType } from '../infer/sortType';
import { requiresWholeColumn } from './requiresWholeColumn';
import { withPush, type TRealm } from '../scopedRealm';
import { usesOrdinalReference, usesRecursion } from './evaluate';
import {
  fixColumnExp,
  massageColumnType,
  refersToOtherColumnsByName,
} from './utils';
import { prettyPrintAST } from '../parser/utils';

export const inferTable = async (realm: TRealm, table: AST.Table) => {
  const { inferContext: ctx } = realm;

  const tableDef = table.args[0];
  const tableName = getIdentifierString(tableDef);

  console.log('inferTable', tableName, prettyPrintAST(table));

  ctx.stack.createNamespace(tableName);
  const type = await withPush(
    realm,
    async (tableRealm) => {
      tableRealm.inferContext.stack.set('first', buildType.boolean());
      tableRealm.stack.set('first', Value.Scalar.fromValue(false));

      for (const tableItem of table.args.slice(1)) {
        if (tableItem.type === 'table-column') {
          // eslint-disable-next-line no-await-in-loop
          await inferTableColumn(tableRealm, {
            tableName,
            columnAst: tableItem,
            columnName: getIdentifierString(tableItem.args[0]),
          });
        } else {
          throw new Error('panic: unreachable');
        }
      }

      return sortType(getDefined(tableRealm.inferContext.stack.get(tableName)));
    },
    `table ${tableName}`
  );

  realm.inferContext.stack.set(tableName, type);

  return type;
};

type InferTableColumnOptions = {
  columnAst: AST.TableColumnAssign | AST.TableColumn;
  tableName: string;
  columnName: string;
};

export async function inferTableColumn(
  realm: TRealm,
  { columnAst, tableName, columnName }: InferTableColumnOptions
): Promise<Type> {
  const { inferContext: ctx } = realm;
  ctx.stack.createNamespace(tableName);
  const otherColumns = getDefined(ctx.stack.getNamespace(tableName));

  // eslint-disable-next-line no-underscore-dangle
  const _exp: AST.Expression =
    columnAst.type === 'table-column' ? columnAst.args[1] : columnAst.args[2];

  let columnType = await withPush(
    realm,
    async (columnRealm) => {
      columnRealm.inferContext.stack.set('first', buildType.boolean());
      columnRealm.stack.set('first', Value.Scalar.fromValue(false));

      const exp = fixColumnExp(_exp, tableName, otherColumns);

      if (
        (usesRecursion(exp) || usesOrdinalReference(exp)) &&
        !requiresWholeColumn(exp)
      ) {
        return inferTableColumnPerCell(columnRealm, otherColumns, exp);
      }
      if (refersToOtherColumnsByName(exp, otherColumns)) {
        for (const [otherColName, otherCol] of otherColumns) {
          columnRealm.inferContext.stack.set(
            otherColName,
            buildType.column(otherCol, tableName)
          );
        }
      }
      return coerceTableColumnTypeIndices(
        await inferExpression(columnRealm, exp),
        tableName
      );
    },
    `column ${columnName}`
  );

  columnType = massageColumnType(columnType, tableName, columnAst);
  linkToAST(columnAst, columnType);

  // We beed to set the column type as the cell type
  // so that the table gets reconstituted correctly
  ctx.stack.setNamespaced(
    [tableName, columnName],
    columnType.errorCause ? columnType : getDefined(columnType.cellType),
    realm.statementId
  );

  if (!columnType.errorCause && !columnType.cellType) {
    throw new Error('column does not have cell type');
  }

  return columnType;
}

export async function inferTableColumnPerCell(
  realm: TRealm,
  otherColumns: Map<string, Type>,
  columnAst: AST.Expression
) {
  const { inferContext: ctx } = realm;
  // Make other cells in this row available
  // These column types need to be the root type of the column
  // because the inference and evaluation is to be done
  // one single row at a time
  ctx.stack.setMulti(otherColumns);
  return buildType.column(await inferExpression(realm, columnAst));
}
