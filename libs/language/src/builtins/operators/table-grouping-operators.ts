import produce from 'immer';
import { getDefined } from '@decipad/utils';
import { BuiltinSpec } from '../interfaces';
import { Type, build as t } from '../../type';
import { Column, fromJS, FunctionValue } from '../../interpreter/Value';
import { getInstanceof } from '../../utils';
import { OneResult } from '../../interpreter/interpreter-types';

export const tableGroupingOperators: { [fname: string]: BuiltinSpec } = {
  splitby: {
    argCount: 2,
    functorNoAutomap: async ([table, column]) =>
      Type.combine(
        table.isTableOrRow(),
        column.isColumn().withColumnSize(table.tableLength).withAtParentIndex(),
        table.withMinimumColumnCount(1),
        (table) =>
          produce(table, (t) => {
            const columnIndex = getDefined(column.atParentIndex);
            const columnName = table.columnNames?.[columnIndex] ?? 'index';
            t.tableLength = 'unknown';
            t.columnNames = [columnName, 'values'];
            const tableWithout = produce(table, (table) => {
              table.columnTypes =
                table.columnTypes?.filter(
                  (_ct, index) => index !== columnIndex
                ) ?? null;
              table.columnNames =
                table.columnNames?.filter(
                  (_, index) => index !== columnIndex
                ) ?? null;
            });

            const newIndexColumn = produce(column, (column) => {
              column.columnSize = 'unknown';
            });
            t.columnTypes = [newIndexColumn, tableWithout];
          })
      ),
    fnValuesNoAutomap: ([_table, _byColumn]) => {
      const table = getInstanceof(_table, Column);
      const byColumn = getInstanceof(_byColumn, Column);

      const sortMap = byColumn.sortMap();
      const sortedColumn = byColumn.applyMap(sortMap);
      const slices = sortedColumn.contiguousSlices();
      const slicedTables = slices.map(([sliceStartIndex, sliceEndIndex]) => {
        const filteredTable = table.filter((col) => col !== byColumn);
        return filteredTable
          .applyMapToEach(sortMap)
          .sliceEach(sliceStartIndex, sliceEndIndex);
      });
      const uniqueIndexes = slices.map(([uniqueIndex]) => uniqueIndex);
      const uniqueSortedColumn = sortedColumn.applyMap(uniqueIndexes);
      const columnsForNewTable = [
        uniqueSortedColumn,
        Column.fromValues(slicedTables),
      ];
      return Column.fromValues(columnsForNewTable);
    },
  },

  groupby: {
    argCount: 4,
    functorNoAutomap: async ([table, column, outputColumn, aggregationFn]) => {
      const reducerArgType = outputColumn.reduced();
      return Type.combine(
        table.isTable(),
        outputColumn.isColumn().withAtParentIndex(),
        column
          .isColumn()
          .withColumnSize(outputColumn.columnSize)
          .withAtParentIndex(),
        aggregationFn.isFunction(),
        (func) => {
          const functor = getDefined(func.functor);
          return functor(reducerArgType, reducerArgType);
        },
        (outputColumnType) => {
          const indexName =
            table.columnNames?.find(
              (_name, index) => index === column.atParentIndex
            ) ?? 'index';
          const outputName =
            table.columnNames?.find(
              (_name, index) => index === outputColumn.atParentIndex
            ) ?? 'output';
          const restColumnNames = getDefined(table.columnNames).filter(
            (_name, index) =>
              index !== column.atParentIndex &&
              index !== outputColumn.atParentIndex
          );
          const restColumnTypes = getDefined(table.columnTypes).filter(
            (_name, index) =>
              index !== column.atParentIndex &&
              index !== outputColumn.atParentIndex
          );
          const restTableType = t.table({
            length: 'unknown',
            columnNames: restColumnNames,
            columnTypes: restColumnTypes,
          });
          return t.table({
            length: 'unknown',
            indexName,
            columnNames: [indexName, outputName, 'rest'],
            columnTypes: [column.reduced(), outputColumnType, restTableType],
          });
        }
      );
    },
    fnValuesNoAutomap: async (
      [_table, _byColumn, _outputColumn, _aggregationFn],
      argTypes,
      returnType
    ) => {
      const table = getInstanceof(_table, Column);
      const byColumn = getInstanceof(_byColumn, Column);
      const outputColumn = getInstanceof(_outputColumn, Column);
      const aggregationFn = getInstanceof(_aggregationFn, FunctionValue);

      const sortMap = byColumn.sortMap();
      const sortedColumn = byColumn.applyMap(sortMap);
      const sliceMaps = sortedColumn.contiguousSlices();
      const uniqueIndexes = sliceMaps.map(([uniqueIndex]) => uniqueIndex);
      const outputSlices = sliceMaps.map(([start, end]) =>
        outputColumn.slice(start, end)
      );
      const uniqueSortedColumn = sortedColumn.applyMap(uniqueIndexes);
      const aggFn = aggregationFn.fn;
      console.log(aggFn.toString());

      const aggregated = await Promise.all(
        outputSlices.map((slice) => {
          const data = slice.getData();
          if (data.length === 0) {
            return [];
          }
          const firstElement = Promise.resolve(data[0]);
          return data.slice(1).reduce<Promise<OneResult>>(async (acc, elem) => {
            console.log('acc', await acc);
            const result = await aggFn(
              getDefined(argTypes),
              getDefined(returnType),
              await acc,
              elem
            );
            console.log('result:', result);
            return result.getData();
          }, firstElement);
        })
      );
      console.log('aggregated:', aggregated);
      const restTable = table.filter(
        (column) => column !== byColumn && column !== outputColumn
      );
      const sortedRest = restTable.applyMapToEach(sortMap);
      const restSlices = sliceMaps.map(([start, end]) =>
        sortedRest.sliceEach(start, end)
      );
      return Column.fromValues([
        uniqueSortedColumn,
        fromJS(aggregated),
        Column.fromValues(restSlices),
      ]);
    },
  },
};
