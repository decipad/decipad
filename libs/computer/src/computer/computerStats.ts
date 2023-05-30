import {
  Context,
  ContextStats,
  InterpreterStats,
  Realm,
  initialInferStats,
  initialInterpreterStats,
} from '@decipad/language';
import { cloneDeep } from 'lodash';
import { BehaviorSubject } from 'rxjs';

export type ComputerStat = ComputerOnlyStat & ContextStats & InterpreterStats; // for now

interface ComputerOnlyStat {
  elapsedMs: number;
}

const initialComputerStats = (): ComputerOnlyStat => ({
  elapsedMs: 0,
});

export type ComputerStats = {
  stats$: BehaviorSubject<ComputerStat>;
  push: (stat: ComputerOnlyStat) => void;
};

export const createComputerStats = (
  inferContext: Context,
  interpreterRealm: Realm
): ComputerStats => {
  const stats$ = new BehaviorSubject<ComputerStat>({
    ...initialComputerStats(),
    ...initialInferStats(),
    ...initialInterpreterStats(),
  });
  const push = (stat: ComputerOnlyStat) => {
    console.log('PUSH');
    const inferStats = cloneDeep(inferContext.stats);
    inferContext.clearStats();

    const interpreterStats = cloneDeep(interpreterRealm.stats);
    interpreterRealm.clearStats();

    stats$.next({ ...stat, ...inferStats, ...interpreterStats });
  };
  return {
    stats$,
    push,
  };
};
