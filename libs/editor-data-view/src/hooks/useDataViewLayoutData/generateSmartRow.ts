import type { Result, SerializedType, Value } from '@decipad/remote-computer';
import { DataGroup } from '../../types';
import { aggregationExpression } from '../../utils/aggregationExpression';

export interface GenerateSmartRowProps {
  tableName: string;
  columnTypes: SerializedType[];
  columns: Value.TreeColumn[];
  previousColumns: Value.TreeColumn[];
  previousColumnTypes: SerializedType[];
  valuePath: Array<Result.OneResult>;
  global?: boolean;
  rotate: boolean;
}

export type GenerateSmartRow = (props: GenerateSmartRowProps) => DataGroup;

export const generateSmartRow: GenerateSmartRow = ({
  tableName,
  columnTypes,
  columns,
  previousColumns,
  previousColumnTypes,
  valuePath,
  global = false,
  rotate,
}): DataGroup => {
  const [firstColumn, ...rest] = columns;

  return {
    elementType: 'smartrow',
    children:
      rest.length > 0
        ? [
            generateSmartRow({
              tableName,
              columnTypes: columnTypes.slice(1),
              columns: rest,
              previousColumns: [...previousColumns, firstColumn],
              previousColumnTypes: [...previousColumnTypes, columnTypes[0]],
              valuePath,
              global,
              rotate,
            }),
          ]
        : [],
    global,
    type: columnTypes[0],
    value: firstColumn.aggregation,
    aggregationExpression: aggregationExpression(
      tableName,
      previousColumns,
      previousColumnTypes,
      valuePath
    ),
  };
};
