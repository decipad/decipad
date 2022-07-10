import { FC, useCallback, useMemo, useState } from 'react';
import { Select } from '../../atoms';
import { Column } from '../../types';
import {
  AggregationType,
  columnAggregationTypes,
} from './columnAggregationTypes';

interface SmartColumnCellProps {
  column: Column;
}

const aggregationTypeToOption = (aggType: AggregationType) => aggType.name;

export const SmartColumnCell: FC<SmartColumnCellProps> = ({ column }) => {
  console.log({ column });
  const availableAggregationTypes = useMemo(
    () => columnAggregationTypes(column),
    [column]
  );

  console.log({ availableAggregationTypes });

  const [selectedAggregationType, setSelectedAggregationType] = useState<
    AggregationType | undefined
  >();

  const onSelectedAggregationChange = useCallback(
    (name: string) => {
      const aggType = availableAggregationTypes.find(
        (agg) => agg.name === name
      );
      if (aggType) {
        setSelectedAggregationType(aggType);
      }
    },
    [availableAggregationTypes]
  );

  return (
    <Select
      options={availableAggregationTypes.map(aggregationTypeToOption)}
      value={selectedAggregationType?.name}
      onChange={onSelectedAggregationChange}
    ></Select>
  );
};
