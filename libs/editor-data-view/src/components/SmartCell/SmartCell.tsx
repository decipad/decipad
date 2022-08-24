import { FC } from 'react';
import { templates } from '@decipad/ui';
import { useComputer } from '@decipad/react-contexts';
import { useSmartColumn } from '../../hooks';
import { SmartProps } from '../DataViewDataLayout';

export const SmartCell: FC<SmartProps> = ({
  column,
  tableName,
  aggregationType,
  rowSpan,
  colSpan,
  onHover,
  hover,
  alignRight,
}: SmartProps) => {
  const computer = useComputer();

  computer.expressionResultFromText$(`average(${tableName}.${column.value})`);
  const smartColumn = useSmartColumn(column, aggregationType);

  return smartColumn?.columnAggregation === undefined ? null : (
    <templates.SmartCell
      aggregationType={aggregationType}
      aggregation={smartColumn?.columnAggregation}
      rowSpan={rowSpan}
      colSpan={colSpan}
      onHover={onHover}
      hover={hover}
      alignRight={alignRight}
    ></templates.SmartCell>
  );
};
