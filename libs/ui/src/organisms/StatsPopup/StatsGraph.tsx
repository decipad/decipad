import { FC, useMemo } from 'react';
import { PlotResult, PlotSpec } from '../PlotResult/PlotResult';

export interface ComputeRequestStats {
  _id: number;
  elapsedMs: number;
  newBlockCount: number;
}

export interface StatsGraphProps {
  stats: ComputeRequestStats[];
}

export const StatsGraph: FC<StatsGraphProps> = ({ stats }) => {
  const spec: PlotSpec = useMemo(
    () => ({
      data: {
        values: stats,
      },
      mark: 'bar',
      encoding: {
        x: {
          field: '_id',
          type: 'ordinal',
        },
        y: {
          field: { repeat: 'layer' },
          type: 'quantitative',
        },
        color: { datum: { repeat: 'layer' }, title: 'Computer request' },
        xOffset: { datum: { repeat: 'layer' } },
      },
    }),
    [stats]
  );
  const data = useMemo(
    () => ({
      values: stats,
    }),
    [stats]
  );
  return (
    <PlotResult
      repeatedColumns={['elapsedMs', 'newBlockCount']}
      spec={spec}
      data={data}
    />
  );
};
