import { FC } from 'react';
import { SerializedType, Interpreter } from '@decipad/computer';
import { PowerTableDataLayout } from '..';
import { AggregationKind } from '../../types';

interface PowerTableDataProps {
  values: Interpreter.ResultTable;
  types: SerializedType[];
  selectedAggregationTypes: Array<AggregationKind | undefined>;
}

export const PowerTableData: FC<PowerTableDataProps> = ({
  values,
  types,
  selectedAggregationTypes,
}) => {
  return (
    <PowerTableDataLayout
      values={values}
      types={types}
      aggregationTypes={selectedAggregationTypes}
    />
  );
};
