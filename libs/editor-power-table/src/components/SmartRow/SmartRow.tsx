import { FC } from 'react';
import { templates } from '@decipad/ui';
import { Result } from '@decipad/computer';
import { useSmartColumns } from '../../hooks';

type SmartColumn = Result.Result;

interface SmartRowProps {
  columns: SmartColumn[];
  rowSpan: number;
}

export const SmartRow: FC<SmartRowProps> = ({
  columns,
  rowSpan,
}: SmartRowProps) => {
  const { columnAggregations } = useSmartColumns(columns);
  return (
    <templates.SmartRow
      rowSpan={rowSpan}
      columnAggregations={columnAggregations}
    ></templates.SmartRow>
  );
};
