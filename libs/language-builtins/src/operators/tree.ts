// eslint-disable-next-line no-restricted-imports
import { Type, Unit, Value, buildType, compare } from '@decipad/language-types';
import { getDefined, getInstanceof } from '@decipad/utils';
import { FullBuiltinSpec } from '../interfaces';
import { sortMap, contiguousSlices } from '@decipad/column';
import { UnknownValue } from 'libs/language-types/src/Value';
import { BuiltinContextUtils } from '../types';
import { ONE } from '@decipad/number';

const makeTreeValueAfterPreAggregations = async (
  root: Value.Value,
  table: Value.Table
): Promise<Value.Tree> => {
  const [firstColumn] = table.columns;
  if (!firstColumn) {
    return Value.Tree.empty(root);
  }
  const firstColumnSortMap = await sortMap(firstColumn, compare);
  const sortedColumns = await Promise.all(
    table.columns.map((column) =>
      Value.MappedColumn.fromColumnValueAndMap(column, firstColumnSortMap)
    )
  );
  const [firstSortedColumn, ...restSortedColumns] = sortedColumns;
  const slicesMap = await contiguousSlices(firstSortedColumn, compare);

  const children: Value.Tree[] = await Promise.all(
    slicesMap.map(async ([start, end]) => {
      const subRoot = (await firstSortedColumn.atIndex(start)) ?? UnknownValue;
      const subColumns = restSortedColumns.map((column) =>
        Value.Column.fromGenerator(() => column.values(start, end + 1))
      );
      return makeTreeValueAfterPreAggregations(
        subRoot,
        Value.Table.fromNamedColumns(subColumns, table.columnNames.slice(1))
      );
    })
  );
  return Value.Tree.from(root, table.columnNames, children);
};

const makeTreeValue = async (
  ctx: BuiltinContextUtils,
  root: Value.Value,
  _table: Value.Table,
  tableType: Type,
  preAggregations?: Type
): Promise<Value.Tree> => {
  let table = _table;
  if (preAggregations) {
    table = Value.Table.fromNamedColumns(
      await Promise.all(
        table.columns.map(async (column, index) => {
          const preAggregationColumnIndex = getDefined(
            preAggregations.columnNames
          ).indexOf(table.columnNames[index]);
          if (preAggregationColumnIndex >= 0) {
            const preAggregationColumnAsUnits =
              preAggregations.columnTypes?.[preAggregationColumnIndex]?.unit;
            if (preAggregationColumnAsUnits) {
              const [operatorAsUnit, ...paramsAsUnits] =
                preAggregationColumnAsUnits;
              const columnInputType = buildType.column(
                getDefined(tableType?.columnTypes?.[index])
              );
              return ctx.callBuiltin(
                ctx,
                operatorAsUnit.unit,
                [
                  column,
                  ...paramsAsUnits.map(() => Value.NumberValue.fromValue(ONE)),
                ],
                [
                  columnInputType,
                  ...paramsAsUnits.map((unit) => buildType.number([unit])),
                ],
                columnInputType
              );
            }
          }
          return column;
        })
      ),
      table.columnNames
    );
  }
  return makeTreeValueAfterPreAggregations(root, table);
};

const aggregateFunctor = async (
  type: Type,
  preAggregation: [string | undefined, ...Unit.Unit[]],
  utils: BuiltinContextUtils
): Promise<Type> => {
  const [aggFunction, ...aggArgs] = preAggregation;
  if (!aggFunction) {
    return type;
  }
  const newType = await utils.callBuiltinFunctor(utils, aggFunction, [
    buildType.column(type),
    ...aggArgs.map((unit) => buildType.number([unit])),
  ]);

  return newType.cellType ?? newType;
};

export const tree: FullBuiltinSpec = {
  argCount: [1, 2],
  functorNoAutomap: async ([table, _preAggregations], _, utils) =>
    (await table.isTable()).mapType(async (table) => {
      let columnTypes = getDefined(table.columnTypes);
      const columnNames = getDefined(table.columnNames);

      if (_preAggregations) {
        const preAggregations = await _preAggregations.isTable();
        if (preAggregations.errorCause) {
          return preAggregations;
        }
        columnTypes = await Promise.all(
          columnTypes.map(async (type, index) => {
            const columnName = columnNames[index];
            const columnIndex = getDefined(preAggregations.columnNames).indexOf(
              columnName
            );
            const columnType = await getDefined(preAggregations.columnTypes)[
              columnIndex
            ].isScalar('number');
            if (columnType.errorCause) {
              return columnType;
            }
            return aggregateFunctor(
              type,
              [columnType.unit?.[0]?.unit, ...(columnType.unit ?? []).slice(1)],
              utils
            );
          })
        );
      }

      return buildType.tree({
        columnTypes,
        columnNames,
      });
    }),
  fnValuesNoAutomap: async ([table], [tableType, preAggregations], ctx) =>
    makeTreeValue(
      ctx,
      UnknownValue,
      getInstanceof(table, Value.Table),
      tableType,
      preAggregations
    ),
  explanation: 'make a sorted and aggregated tree out of a table.',
  syntax: 'tree(Table)',
  formulaGroup: 'Tables',
  example: 'tree(SalesTable)',
};
