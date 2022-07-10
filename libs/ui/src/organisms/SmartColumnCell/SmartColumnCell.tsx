import { Result } from '@decipad/computer';
import { useComputer } from '@decipad/react-contexts';
import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { EMPTY } from 'rxjs';
import { Path } from 'slate';
import { Select } from '../../atoms';
import { Column } from '../../types';
import { CodeResult } from '../CodeResult/CodeResult';
import { AggregationType } from './columnAggregationTypes';
import { useColumnAggregationTypes } from './useColumnAggregationTypes';

interface SmartColumnCellProps {
  tableName: string;
  tablePath?: Path;
  column: Column;
  columnIndex: number;
}

const aggregationTypeToOption = (aggType: AggregationType) => aggType.name;

export const SmartColumnCell: FC<SmartColumnCellProps> = ({
  tableName,
  tablePath,
  column,
  columnIndex,
}) => {
  const computer = useComputer();

  const [selectedAggregationType, setSelectedAggregationType] = useState<
    AggregationType | undefined
  >();
  const availableAggregationTypes = useColumnAggregationTypes({
    column,
    tablePath,
    columnIndex,
  });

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
