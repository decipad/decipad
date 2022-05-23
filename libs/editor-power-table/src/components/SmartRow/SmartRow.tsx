import { FC } from 'react';
import { templates } from '@decipad/ui';
import { Result } from '@decipad/computer';
import { useSmartColumns } from '../../hooks';

type SmartColumn = Result.Result;

interface SmartRowProps {
  columns: SmartColumn[];
}

export const SmartRow: FC<SmartRowProps> = ({ columns }: SmartRowProps) => {
  const { columnAggregations } = useSmartColumns(columns);
  return (
    <templates.SmartRow
      columnAggregations={columnAggregations}
    ></templates.SmartRow>
  );
};
