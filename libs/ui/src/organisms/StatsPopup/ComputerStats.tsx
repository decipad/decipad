import { FC, useMemo } from 'react';
import { ComputerStat } from '@decipad/computer';
import { PlotResult, PlotSpec } from '../PlotResult/PlotResult';

export interface StatsGraphProps {
  stats: ComputerStat[];
}

const columns: Array<keyof ComputerStat> = [
  'inferStatementCount',
  'inferExpressionCount',
  'evaluateCount',
  'evaluateStatementCount',
];

export const ComputerStats: FC<StatsGraphProps> = ({ stats }) => {
  const specElapsed = useMemo(
    (): PlotSpec => ({
      data: {
        values: stats,
      },
      mark: { type: 'line', tooltip: { content: 'data' } },
      encoding: {
        x: {
          field: '_id',
          type: 'ordinal',
        },
        y: {
          field: 'elapsedMs',
          type: 'quantitative',
        },
      },
    }),
    [stats]
  );

  const specOther = useMemo(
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
  return (
    <div>
      <PlotResult repeatedColumns={columns} spec={specElapsed} data={data} />;
      <PlotResult repeatedColumns={columns} spec={specOther} data={data} />;
    </div>
  );
};
