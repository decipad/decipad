import { DataViewStat } from '@decipad/react-contexts';
import { FC, useMemo } from 'react';
import { PlotResult } from '../PlotResult/PlotResult';

export interface StatsGraphProps {
  stats: DataViewStat[];
}

const columns: Array<keyof DataViewStat> = ['computeLayoutElapsedTimeMs'];

export const DataViewStats: FC<StatsGraphProps> = ({ stats }) => {
  const data = useMemo(
    () => ({
      values: stats,
    }),
    [stats]
  );
  return (
    <div>
      <PlotResult repeatedColumns={columns} data={{ table: [data] }} />
    </div>
  );
};
