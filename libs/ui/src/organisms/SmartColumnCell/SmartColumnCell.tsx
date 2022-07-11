import { Result } from '@decipad/computer';
import { useComputer } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import {
  DragEvent,
  FC,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { EMPTY } from 'rxjs';
import { Path } from 'slate';
import { Select } from '../../atoms';
import { cssVar, p12Regular } from '../../primitives';
import { table } from '../../styles';
import { Column } from '../../types';
import { CodeResult } from '../CodeResult/CodeResult';
import { AggregationType } from './columnAggregationTypes';
import { useColumnAggregationTypes } from './useColumnAggregationTypes';

const resultWrapperStyles = css({
  marginLeft: '1rem',
  userSelect: 'all',
  cursor: 'grab',
  paddingRight: table.cellSidePadding,
});

const grabbingStyles = css({
  cursor: 'grabbing',
});

const smartColumnCellStyles = css(p12Regular, {
  color: cssVar('weakerTextColor'),
  whiteSpace: 'nowrap',
  // padding: '0.25rem 1rem',
  lineHeight: table.cellLineHeight,
  position: 'relative',
  display: 'grid',
  gridTemplateColumns: '1fr 0.5fr 0.5fr 1fr',
});

const aggregationTypeToOption = (aggType: AggregationType) => aggType.name;

interface SmartColumnCellProps {
  readonly tableName: string;
  readonly tablePath?: Path;
  readonly column: Column;
  readonly columnIndex: number;
  readonly onDragStartSmartCell: (
    expression?: string | null
  ) => (e: DragEvent<HTMLDivElement>) => void;
  readonly onSmartCellAggregationTypeChange: (
    aggType: AggregationType | undefined
  ) => void;
  readonly selectedSmartCellAggregationType?: string;
}

export const SmartColumnCell: FC<SmartColumnCellProps> = ({
  tableName,
  tablePath,
  column,
  columnIndex,
  onDragStartSmartCell,
  selectedSmartCellAggregationType,
  onSmartCellAggregationTypeChange,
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

  useEffect(() => {
    if (
      !selectedAggregationType ||
      selectedAggregationType.name !== selectedSmartCellAggregationType
    ) {
      if (availableAggregationTypes) {
        const aggType = availableAggregationTypes.find(
          (agg) => agg.name === selectedSmartCellAggregationType
        );
        if (aggType) {
          setSelectedAggregationType(aggType);
        }
      }
    }
  }, [
    availableAggregationTypes,
    selectedAggregationType,
    selectedSmartCellAggregationType,
  ]);

  const [result, setResult] = useState<Result.Result | null>(null);

  const onSelectedAggregationChange = useCallback(
    (name: string) => {
      if (!name) {
        setSelectedAggregationType(undefined);
        onSmartCellAggregationTypeChange(undefined);
        setResult(null);
        return;
      }
      const aggType =
        name && availableAggregationTypes.find((agg) => agg.name === name);
      if (aggType) {
        onSmartCellAggregationTypeChange(aggType);
      }
    },
    [availableAggregationTypes, onSmartCellAggregationTypeChange]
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

  // Drag and drop

  const [grabbing, setGrabbing] = useState(false);

  const onDragExpression = useMemo(
    () => onDragStartSmartCell(expression),
    [expression, onDragStartSmartCell]
  );

  const onDragStart = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      setGrabbing(true);
      onDragExpression(event);
    },
    [onDragExpression]
  );

  return (
    <div css={smartColumnCellStyles}>
      <span>&nbsp;</span>
      <span>
        {(selectedAggregationType &&
          (selectedAggregationType.shortName ||
            selectedAggregationType.name)) ||
          'Calculate'}
      </span>
      <Select
        variant="transparent"
        caretColor="weak"
        options={[
          '',
          ...(availableAggregationTypes?.map(aggregationTypeToOption) ?? []),
        ]}
        value={selectedAggregationType?.name}
        onChange={onSelectedAggregationChange}
      ></Select>
      <span
        css={[resultWrapperStyles, grabbing && grabbingStyles]}
        draggable
        onDragStart={onDragStart}
        onDragEnd={() => setGrabbing(false)}
      >
        {result && <CodeResult variant="inline" {...result} />}
      </span>
    </div>
  );
};
