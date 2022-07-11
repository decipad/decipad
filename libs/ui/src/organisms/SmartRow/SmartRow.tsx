import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { DragEvent, FC } from 'react';
import { Path } from 'slate';
import { cssVar } from '../../primitives';
import { table } from '../../styles';
import { Column } from '../../types';
import { SmartColumnCell } from '../SmartColumnCell/SmartColumnCell';

const border = `1px solid ${cssVar('strongHighlightColor')}`;

const tableRowStyles = css({
  '> th:nth-of-type(2)': {
    borderLeft: border,
  },
  '> th': {
    borderRight: border,
    borderBottom: border,
  },
  '> th:first-of-type': {
    border: 'unset',
  },
});

interface SmartRowProps {
  readonly tableName: string;
  readonly tablePath?: Path;
  readonly columns: Column[];
  readonly onDragStartSmartCell?: (
    expression?: string | null
  ) => (e: DragEvent<HTMLDivElement>) => void;
  readonly onSmartCellAggregationTypeChange: (
    columnIndex: number,
    aggType: string | undefined
  ) => void;
  readonly selectedSmartCellAggregationTypes?: Array<string | undefined>;
}

export const SmartRow: FC<SmartRowProps> = ({
  tableName,
  tablePath,
  columns,
  onDragStartSmartCell = () => noop,
  selectedSmartCellAggregationTypes = [],
  onSmartCellAggregationTypeChange,
}) => {
  return (
    <tr
      css={[
        tableRowStyles,
        css({
          position: 'relative',
          display: 'grid',
          gridTemplate: table.rowTemplate(columns.length, false),
        }),
      ]}
    >
      <th></th>
      {columns.map((column, index) => (
        <th key={index}>
          {index > 0 && (
            <SmartColumnCell
              onDragStartSmartCell={onDragStartSmartCell}
              selectedSmartCellAggregationType={
                selectedSmartCellAggregationTypes[index]
              }
              onSmartCellAggregationTypeChange={(aggType) =>
                onSmartCellAggregationTypeChange(index, aggType?.name)
              }
              tableName={tableName}
              tablePath={tablePath}
              columnIndex={index}
              column={column}
            ></SmartColumnCell>
          )}
        </th>
      ))}
      <th></th>
    </tr>
  );
};
