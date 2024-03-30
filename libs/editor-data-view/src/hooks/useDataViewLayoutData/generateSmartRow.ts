import {
  Unknown,
  type Result,
  type SerializedType,
  type Value,
} from '@decipad/remote-computer';
import { type DataViewFilter } from '@decipad/editor-types';
import { type DataGroup } from '../../types';
import { aggregationExpression as createAggregationExpression } from '../../utils/aggregationExpression';
import { tryBuildingResult } from './tryBuildingResult';

export interface GenerateSmartRowProps {
  aggregation: Result.Result | undefined;
  tableName: string;
  columnTypes: SerializedType[];
  columns: Value.TreeColumn[];
  previousColumns: Value.TreeColumn[];
  previousColumnTypes: SerializedType[];
  previousFilters: Array<DataViewFilter | undefined>;
  valuePath: Array<Result.OneResult>;
  aggregations: Array<string | undefined>;
  roundings: Array<string | undefined>;
  filters: Array<DataViewFilter | undefined>;
  global?: boolean;
  rotate: boolean;
  indent?: number;
}

export type GenerateSmartRow = (props: GenerateSmartRowProps) => DataGroup;

export const generateSmartRow: GenerateSmartRow = ({
  aggregation,
  tableName,
  columnTypes,
  columns,
  previousColumns,
  previousColumnTypes,
  previousFilters,
  valuePath,
  aggregations,
  roundings,
  filters,
  global = false,
  rotate,
  indent = 0,
}): DataGroup => {
  // console.log(`>>>>>>>>>>>> generateSmartRow (${indent})`, {
  //   tableName,
  //   columns,
  //   columnTypes,
  //   valuePath,
  //   aggregations,
  //   filters,
  // });
  const [firstColumn, ...rest] = columns;

  const newPreviousColumns = [...previousColumns, firstColumn];
  const newPreviousColumnTypes = [...previousColumnTypes, columnTypes[0]];
  const newPreviousFilters = [...previousFilters, filters[0]];

  const children =
    rest.length > 0
      ? [
          generateSmartRow({
            aggregation: tryBuildingResult(rest[0].aggregation, columnTypes[1]),
            tableName,
            columnTypes: columnTypes.slice(1),
            columns: rest,
            previousColumns: newPreviousColumns,
            previousColumnTypes: newPreviousColumnTypes,
            previousFilters: newPreviousFilters,
            valuePath,
            aggregations: aggregations.slice(1),
            roundings: roundings.slice(1),
            filters: filters.slice(1),
            global,
            rotate,
            indent: indent + 1,
          }),
        ]
      : [];

  const aggregationExpression = createAggregationExpression(
    tableName,
    newPreviousColumns,
    newPreviousColumnTypes,
    valuePath,
    previousFilters,
    aggregations[0],
    roundings[0],
    filters[0]
  );

  // console.log(`<<<<<<<<<<<< generateSmartRow (${indent})`);

  return {
    elementType: 'smartrow',
    children,
    global,
    type: columnTypes[0],
    value: aggregation?.value ?? Unknown,
    aggregationExpression,
  };
};
