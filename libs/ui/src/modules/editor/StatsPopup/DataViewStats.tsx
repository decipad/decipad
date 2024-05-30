import { DataViewStat } from '@decipad/react-contexts';
import { FC, useMemo } from 'react';
import { PlotResult } from '../PlotResult/PlotResult';

export interface StatsGraphProps {
  stats: DataViewStat[];
}

export const DataViewStats: FC<StatsGraphProps> = ({ stats }) => {
  const data = useMemo(
    () => ({
      values: stats,
    }),
    [stats]
  );
  return (
    <div>
      <PlotResult data={{ table: [data] }} />
    </div>
  );
};
