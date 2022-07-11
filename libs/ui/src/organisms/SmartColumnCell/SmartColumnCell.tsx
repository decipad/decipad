import { Result } from '@decipad/computer';
import { useComputer } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { EMPTY } from 'rxjs';
import { Path } from 'slate';
import { Select } from '../../atoms';
import { p12Regular } from '../../primitives';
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

const resultWrapperStyles = css({
  marginLeft: '1rem',
});

const smartColumnCellStyles = css(p12Regular, {
  padding: '0.5rem 1rem',
  display: 'flex',
  position: 'relative',
});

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

  const [result, setResult] = useState<Result.Result | null>(null);

  const onSelectedAggregationChange = useCallback(
    (name: string) => {
      if (!name) {
        setSelectedAggregationType(undefined);
        setResult(null);
        return;
      }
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

  useEffect(() => {
    const sub = (
      (expression && computer.expressionResultFromText$(expression)) ||
      EMPTY
    ).subscribe(setResult);
    return () => sub.unsubscribe();
  }, [computer, expression]);

  return (
    <div css={smartColumnCellStyles}>
      <span>
        {selectedAggregationType &&
          (selectedAggregationType.shortName || selectedAggregationType.name)}
      </span>
      <Select
        variant="transparent"
        options={[
          '',
          ...(availableAggregationTypes?.map(aggregationTypeToOption) ?? []),
        ]}
        value={selectedAggregationType?.name}
        onChange={onSelectedAggregationChange}
      ></Select>
      <span css={resultWrapperStyles}>
        {result && <CodeResult variant="inline" {...result} />}
      </span>
    </div>
  );
};
