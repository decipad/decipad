import { FC } from 'react';
import { Aggregation } from '@decipad/ui';
import { AnyElement } from '@decipad/editor-types';
import { SerializedType } from '@decipad/computer';
import { ColumnLike, Comparable } from '@decipad/column';
import { useAggregation } from '../../hooks/useAggregation';
import { PreviousColumns } from '../../types';

interface GroupAggregationProps {
  tableName: string;
  aggregationType?: string;
  element?: AnyElement;
  column?: {
    type: SerializedType;
    value: ColumnLike<Comparable>;
    name: string;
  };
  previousColumns: PreviousColumns;
  roundings: Array<string | undefined>;
}

export const GroupAggregation: FC<GroupAggregationProps> = ({
  tableName,
  aggregationType,
  element,
  column,
  previousColumns,
  roundings,
}) => {
  console.log('GroupAggregation', {
    tableName,
    aggregationType,
    element,
    column,
    previousColumns,
    roundings,
  });
  const { result } = useAggregation({
    tableName,
    aggregationType,
    column,
    previousColumns,
    roundings,
  });
  return (
    result && (
      <Aggregation
        aggregationType={aggregationType}
        result={result}
        element={element}
      />
    )
  );
};
