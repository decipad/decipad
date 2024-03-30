import {
  Unknown,
  type Result,
  type SerializedType,
  type Value,
} from '@decipad/remote-computer';
import { DataGroup } from '../../types';
import { aggregationExpression as createAggregationExpression } from '../../utils/aggregationExpression';
import { tryBuildingResult } from './tryBuildingResult';

export interface GenerateSmartRowProps {
  aggregation: Result.Result | undefined;
  tableName: string;
  columnTypes: SerializedType[];
  columns: Value.TreeColumn[];
  previousColumns: Value.TreeColumn[];
  previousColumnTypes: SerializedType[];
  valuePath: Array<Result.OneResult>;
  aggregations: Array<string | undefined>;
  roundings: Array<string | undefined>;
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
  valuePath,
  aggregations,
  roundings,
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
  // });
  const [firstColumn, ...rest] = columns;

  const newPreviousColumns = [...previousColumns, firstColumn];
  const newPreviousColumnTypes = [...previousColumnTypes, columnTypes[0]];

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
            valuePath,
            aggregations: aggregations.slice(1),
            roundings: roundings.slice(1),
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
    aggregations[0],
    roundings[0]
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
