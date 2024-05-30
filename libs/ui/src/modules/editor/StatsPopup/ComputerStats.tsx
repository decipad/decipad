import type {
  ComputerExpressionResultStat,
  ComputerStat,
} from '@decipad/remote-computer';
import { FC, useMemo } from 'react';
import { PlotResult } from '../PlotResult/PlotResult';

export interface StatsGraphProps {
  computerRequestStatSamples: ComputerStat[];
  computerExpressionResultStatSamples: ComputerExpressionResultStat[];
}

export const ComputerStats: FC<StatsGraphProps> = ({
  computerRequestStatSamples,
  computerExpressionResultStatSamples,
}) => {
  const computerRequestData = useMemo(
    () => ({
      values: computerRequestStatSamples,
    }),
    [computerRequestStatSamples]
  );

  const computerExpressionResultData = useMemo(
    () => ({
      values: computerExpressionResultStatSamples,
    }),
    [computerExpressionResultStatSamples]
  );

  return (
    <div>
      <h3>Request to results:</h3>
      <PlotResult data={{ table: [computerRequestData] }} />
      <PlotResult data={{ table: [computerRequestData] }} />

      <h3>Expression results:</h3>

      <PlotResult data={{ table: [computerExpressionResultData] }} />
    </div>
  );
};
