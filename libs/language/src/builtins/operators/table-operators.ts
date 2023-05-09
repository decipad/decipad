import { getDefined } from '@decipad/utils';
import { dequal } from 'dequal';
import produce from 'immer';
import {
  getColumnLike,
  isColumnLike,
  Row,
  Table,
  RuntimeError,
  sortMap,
  applyMap,
  applyFilterMap,
  Value,
} from '../../value';
import { OneResult } from '../../interpreter/interpreter-types';
import { ConcatenatedColumn } from '../../lazy/ConcatenatedColumn';
import { buildType as t, Type } from '../../type';
import { getInstanceof, zip } from '../../utils';
import { BuiltinSpec } from '../interfaces';
import { compare } from '../../compare';

export const tableOperators: { [fname: string]: BuiltinSpec } = {
  lookup: {
    argCount: 2,
    functorNoAutomap: ([table, cond]) => {
      const isBoolColumn = cond.isColumn().reduced().isScalar('boolean');

      const whenTable = (table: Type) =>
        table
          .isTable()
          .withMinimumColumnCount(1)
          .mapType((table) => {
            const columnTypes = getDefined(table.columnTypes);
            const columnNames = getDefined(table.columnNames);

            return Type.either(
              isBoolColumn,
              columnTypes[0].sameAs(cond)
            ).mapType(() => t.row(columnTypes, columnNames, table.indexName));
          });

      if (table.cellType != null) {
        return table.isColumn().reduced();
      } else {
        return whenTable(table);
      }
    },
    fnValuesNoAutomap: (
      [tableOrColumn, needle],
      // eslint-disable-next-line default-param-last
      [tableType] = [],
      realm
    ): Value => {
      const getNeedleIndexAtTable = (table: Table) => {
        const needleVal = needle.getData();
        const firstColumn = table.columns[0];

        return firstColumn.values.findIndex(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (value) => compare(value.getData() as any, needleVal as any) === 0
        );
      };

      if (isColumnLike(tableOrColumn)) {
        const originalTable = getInstanceof(
          getDefined(realm).stack.get(
            getDefined(tableType.indexedBy),
            'global'
          ),
          Table
        );

        const index = getNeedleIndexAtTable(originalTable);
        if (index === -1) {
          throw new RuntimeError(
            `Could not find a row with the given condition`
          );
        }

        return getDefined(
          tableOrColumn.atIndex(index),
          `could not find element at position ${index}`
        );
      }

      const table = getInstanceof(tableOrColumn, Table);

      let rowIndex: number;
      if (isColumnLike(needle)) {
        rowIndex = (needle.getData() as OneResult[]).findIndex(Boolean);
      } else {
        rowIndex = getNeedleIndexAtTable(table);
      }

      if (rowIndex === -1) {
        throw new RuntimeError(`Could not find a row with the given condition`);
      }

      return Row.fromNamedCells(
        table.columns.map((column) =>
          getDefined(
            column.atIndex(rowIndex),
            `could not find element at row ${rowIndex}`
          )
        ),
        table.columnNames
      );
    },
    explanation: 'Lookup first row that matches a condition.',
    formulaGroup: 'Tables',
    syntax: 'lookup(Table, Column Condition)',
    example: 'lookup(Prices, Prices.Discount == 10%)',
  },

  concatenate: {
    argCount: 2,
    functor: ([tab1, tab2]) => {
      return Type.combine(tab1.isTable(), tab2.isTable()).mapType(() => {
        if (!dequal(new Set(tab1.columnNames), new Set(tab2.columnNames))) {
          return t.impossible('Incompatible tables');
        }
        if (tab1.columnTypes?.length !== tab2.columnTypes?.length) {
          return t.impossible('Incompatible tables');
        }

        // Check that column types match, even though we don't care about column order
        for (const tab1ColIndex in tab1.columnNames as string[]) {
          if (typeof tab1ColIndex === 'number') {
            const tab1ColName = (tab1.columnNames as string[])[tab1ColIndex];
            const tab2ColIndex = tab2.columnNames?.indexOf(tab1ColName);
            if (tab2ColIndex === undefined) {
              throw new Error('Something went wrong comparing tables.');
            }
            const tab1ColType = (tab1.columnTypes as Type[])[tab1ColIndex];
            const tab2ColType = (tab2.columnTypes as Type[])[tab2ColIndex];

            if (!dequal(tab1ColType, tab2ColType)) {
              return t.impossible('Incompatible tables');
            }
          }
        }

        return tab1;
      });
    },
    fnValues: ([tab1, tab2]) => {
      const { columns: cols1, columnNames: names1 } = getInstanceof(
        tab1,
        Table
      );
      const { columns: cols2, columnNames: names2 } = getInstanceof(
        tab2,
        Table
      );

      const tab2Sorted = zip(names2, cols2).sort((a, b) => {
        const aIndex = names1.indexOf(a[0]);
        const bIndex = names1.indexOf(b[0]);
        if (aIndex < bIndex) return -1;
        if (aIndex > bIndex) return 1;
        return 0;
      });

      return Table.fromNamedColumns(
        zip(
          cols1,
          tab2Sorted.map((x) => x[1])
        ).map(([c1, c2]) => new ConcatenatedColumn(c1, c2)),
        getDefined(names1)
      );
    },
    explanation: 'Joins two tables or columns into one.',
    syntax: 'concatenate(Table1.Col1, Table2.Col2)',
    example: 'concatenate(Day1.Sales, Day2.Sales)',
    formulaGroup: 'Tables or Columns',
  },

  sortby: {
    argCount: 2,
    argCardinalities: [1, 2],
    functor: ([table, column]) =>
      Type.combine(column.isColumn().withAtParentIndex(), table.isTable()),
    fnValues: ([_table, _column]) => {
      const column = getColumnLike(_column);
      const map = sortMap(column);
      const table = getInstanceof(_table, Table);
      return table.mapColumns((col) => applyMap(col, map));
    },
    explanation: 'Reorder table rows based on a column.',
    syntax: 'sortby(Table, Table.Column)',
    formulaGroup: 'Tables',
    example: 'sortby(Prices, Prices.Discount)',
  },

  filter: {
    argCount: 2,
    functorNoAutomap: ([table, column]) =>
      Type.combine(
        column.isColumn().reduced().isScalar('boolean'),
        table.isTable(),
        produce((table) => {
          table.indexName = null;
        })
      ),
    fnValuesNoAutomap: ([_table, _column]) => {
      const filterMap = getColumnLike(_column).getData() as boolean[];
      const table = getInstanceof(_table, Table);
      return table.mapColumns((col) => applyFilterMap(col, filterMap));
    },
    explanation: 'Filter table rows based on column values.',
    syntax: 'filter(Table, Column Condition)',
    formulaGroup: 'Tables',
    example: 'filter(Prices, Prices.Discount > 20%)',
  },
  grab: {
    aliasFor: 'filter',
  },
};
