import type { BehaviorSubject } from 'rxjs';
// eslint-disable-next-line no-restricted-imports
import type { ErrSpec } from '@decipad/language-interfaces';

import type { NotebookResults } from '@decipad/computer-interfaces';

export type { ErrSpec };

export interface ContextStats {
  inferProgramCount: number;
  inferStatementCount: number;
  inferExpressionCount: number;
  totalInferProgramTimeMs: number;
}

export interface ComputerRequestStat {
  fullRequestElapsedTimeMs: number;
}

export interface InterpreterStats {
  evaluateCount: number;
  evaluateStatementCount: number;
}

export type ComputerStat = ComputerRequestStat &
  ContextStats &
  InterpreterStats;

export interface ComputerExpressionResultStat {
  expressionResultElapsedTimeMs: number;
}

export type ComputerStats = {
  computerRequestStat$: BehaviorSubject<ComputerStat>;
  pushComputerRequestStat: (stat: ComputerRequestStat) => void;

  pushComputerExpressionResultStat: (
    stat: ComputerExpressionResultStat
  ) => void;
  computerExpressionResultStat$: BehaviorSubject<
    ComputerExpressionResultStat & ContextStats & InterpreterStats
  >;
};

export type NotebookResultStream = BehaviorSubject<NotebookResults>;
