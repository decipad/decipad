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
  aggregations: Array<string | undefined>;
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
  aggregations,
  global = false,
  rotate,
}): DataGroup => {
  const [firstColumn, ...rest] = columns;

  const newPreviousColumns = [...previousColumns, firstColumn];
  const newPreviousColumnTypes = [...previousColumnTypes, columnTypes[0]];

  return {
    elementType: 'smartrow',
    children:
      rest.length > 0
        ? [
            generateSmartRow({
              tableName,
              columnTypes: columnTypes.slice(1),
              columns: rest,
              previousColumns: newPreviousColumns,
              previousColumnTypes: newPreviousColumnTypes,
              valuePath,
              aggregations: aggregations.slice(1),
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
      newPreviousColumns,
      newPreviousColumnTypes,
      valuePath,
      aggregations[0]
    ),
  };
};

export const A = {
  tableName: 'Table',
  columns: [
    {
      name: 'Column1_0',
      aggregation: { n: '2', d: '1', s: '1', infinite: false },
      aggregationName: 'count',
    },
  ],
  columnTypes: [{ kind: 'string' }],
  valuePath: [],
  aggregationName: 'count',
};
