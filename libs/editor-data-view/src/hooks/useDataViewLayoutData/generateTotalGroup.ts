import { Result, SerializedType } from '@decipad/computer';
import { zip } from '@decipad/utils';
import { AggregationKind, DataGroup } from '../../types';
import { generateSmartRow } from './generateSmartRow';

interface GenerateTotalGroupProps {
  columnNames: string[];
  columns: Result.ColumnLike<Result.Comparable>[];
  columnTypes: SerializedType[];
  aggregationTypes: (AggregationKind | undefined)[];
}

export const generateTotalGroup = ({
  columnNames,
  columns,
  columnTypes,
  aggregationTypes,
}: GenerateTotalGroupProps): DataGroup | undefined => {
  if (!aggregationTypes.some(Boolean)) {
    return undefined;
  }
  return generateSmartRow({
    columns: zip(columnTypes, columns),
    columnNames,
    columnIndex: 0,
    aggregationTypes,
    subProperties: [],
  });
};
