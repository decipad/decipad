import { FC, useMemo } from 'react';
import { ComputerStat } from '@decipad/computer';
import { PlotResult, PlotSpec } from '../PlotResult/PlotResult';

export interface StatsGraphProps {
  stats: ComputerStat[];
}

const columns: Array<keyof ComputerStat> = [
  'elapsedMs',
  'inferStatementCount',
  'inferExpressionCount',
  'evaluateCount',
  'evaluateStatementCount',
];

export const StatsGraph: FC<StatsGraphProps> = ({ stats }) => {
  const spec = useMemo(
    (): PlotSpec => ({
      data: {
        values: stats,
      },
      mark: { type: 'bar', tooltip: { content: 'data' } },
      encoding: {
        x: {
          field: '_id',
          type: 'ordinal',
        },
        y: {
          field: { repeat: 'layer' },
          type: 'quantitative',
        },
        color: {
          datum: { repeat: 'layer' },
          title: 'Computer request',
          legend: {
            orient: 'top-right',
            direction: 'vertical',
          },
        },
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
  return <PlotResult repeatedColumns={columns} spec={spec} data={data} />;
};
