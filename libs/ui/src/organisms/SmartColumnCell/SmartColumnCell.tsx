import { Result } from '@decipad/computer';
import { useComputer } from '@decipad/react-contexts';
import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { EMPTY } from 'rxjs';
import { useObservable } from 'rxjs-hooks';
import { Select } from '../../atoms';
import { Column } from '../../types';
import { CodeResult } from '../CodeResult/CodeResult';
import {
  AggregationType,
  columnAggregationTypes,
} from './columnAggregationTypes';

interface SmartColumnCellProps {
  tableName: string;
  column: Column;
}

const aggregationTypeToOption = (aggType: AggregationType) => aggType.name;

export const SmartColumnCell: FC<SmartColumnCellProps> = ({
  tableName,
  column,
}) => {
  const availableAggregationTypes = useMemo(
    () => columnAggregationTypes(column),
    [column]
  );

  const [selectedAggregationType, setSelectedAggregationType] = useState<
    AggregationType | undefined
  >();

  const onSelectedAggregationChange = useCallback(
    (name: string) => {
      const aggType =
        name && availableAggregationTypes.find((agg) => agg.name === name);
      if (aggType) {
        setSelectedAggregationType(aggType);
      }
    },
    [availableAggregationTypes]
  );

  const computer = useComputer();
  const expression = useMemo(() => {
    const columnRef = `${tableName}.${column.name}`;
    return selectedAggregationType?.expression(columnRef);
  }, [column.name, selectedAggregationType, tableName]);

  const [result, setResult] = useState<Result.Result | null>(null);

  useEffect(() => {
    const sub = (
      (expression && computer.expressionResultFromText$(expression)) ||
      EMPTY
    ).subscribe(setResult);
    return () => sub.unsubscribe();
  }, [computer, expression]);

  return (
    <div>
      <Select
        options={[
          '',
          ...(availableAggregationTypes?.map(aggregationTypeToOption) ?? []),
        ]}
        value={selectedAggregationType?.name}
        onChange={onSelectedAggregationChange}
      ></Select>
      {result && <CodeResult variant="inline" {...result} />}
    </div>
  );
};
