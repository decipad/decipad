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

const computerRequestStatColumns: Array<keyof ComputerStat> = [
  'inferStatementCount',
  'inferExpressionCount',
  'evaluateCount',
  'evaluateStatementCount',
];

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
      <PlotResult
        repeatedColumns={computerRequestStatColumns}
        data={{ table: [computerRequestData] }}
      />
      <PlotResult
        repeatedColumns={computerRequestStatColumns}
        data={{ table: [computerRequestData] }}
      />

      <h3>Expression results:</h3>

      <PlotResult
        repeatedColumns={['expressionResultElapsedTimeMs']}
        data={{ table: [computerExpressionResultData] }}
      />
    </div>
  );
};
