import { FC } from 'react';
import { templates } from '@decipad/ui';
import { useSmartColumn } from '../../hooks';
import { SmartProps } from '../PowerTableDataLayout';

export const SmartCell: FC<SmartProps> = ({ column }: SmartProps) => {
  const { columnAggregation } = useSmartColumn(column);
  return (
    <templates.SmartCell aggregation={columnAggregation}></templates.SmartCell>
  );
};
