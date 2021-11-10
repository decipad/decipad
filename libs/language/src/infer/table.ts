import { getDefined, zip } from '@decipad/utils';

import type { AST } from '..';
import { Type, build as t } from '../type';
import { getIdentifierString, getOfType } from '../utils';
import { inferExpression } from '.';
import { Context, pushStackAndPrevious } from './context';

const getLargestColumn = (columnTypes: Type[]) => {
  const columnSizes = new Set([...columnTypes].map((c) => c.columnSize));
  columnSizes.delete(null);
  columnSizes.delete('unknown');
  return Array.from(columnSizes)[0];
};

export const unifyColumnSizes = (
  indexName: string | null,
  types: Type[],
  columnNames: string[]
): Type => {
  const length = getLargestColumn(types) ?? 1;
  const columnTypes = types.map((colValue) => {
    if (colValue.columnSize === length || colValue.columnSize === 'unknown') {
      return colValue.reduced();
    } else if (colValue.columnSize != null) {
      return t.impossible('Incompatible column sizes');
    } else {
      // Because we're so very nice, allow `Column = 1` as syntax sugar.
      return colValue;
    }
  });

  return t.table({ indexName, length, columnTypes, columnNames });
};

export const inferTable = (ctx: Context, expr: AST.Table) => {
  return pushStackAndPrevious(ctx, async () => {
    const columnNames: string[] = [];
    const columnTypes: Type[] = [];

    const addColumn = (name: string, type: Type) => {
      ctx.stack.set(name, type);

      columnTypes.push(type);
      columnNames.push(name);
    };

    for (const tableItem of expr.args) {
      if (tableItem.type === 'table-column') {
        const [colDef, expr] = tableItem.args;
        const name = getIdentifierString(colDef);
        // eslint-disable-next-line no-await-in-loop
        const type = await inferExpression(ctx, expr);

        // Bail on error
        if (type.errorCause) {
          return type;
        }

        addColumn(name, type);
      } else if (tableItem.type === 'table-spread') {
        const ref = getOfType('ref', tableItem.args[0]);

        // eslint-disable-next-line no-await-in-loop
        const sourceTable = (await inferExpression(ctx, ref)).isTable();

        if (sourceTable.errorCause) {
          return sourceTable;
        }

        for (const [name, type] of zip(
          getDefined(sourceTable.columnNames),
          getDefined(sourceTable.columnTypes)
        )) {
          addColumn(name, type);
        }
      }
    }

    return unifyColumnSizes(ctx.inAssignment, columnTypes, columnNames);
  });
};
