import { FC } from 'react';
import { templates } from '@decipad/ui';
import { useSmartColumn } from '../../hooks';
import { SmartProps } from '../PowerTableDataLayout';

export const SmartCell: FC<SmartProps> = ({
  column,
  selectedAggregationType,
}: SmartProps) => {
  const { columnAggregation } = useSmartColumn(column, selectedAggregationType);
  return (
    <templates.SmartCell
      aggregationType={selectedAggregationType}
      aggregation={columnAggregation}
    ></templates.SmartCell>
  );
};
