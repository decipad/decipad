import { Computer } from '@decipad/computer-interfaces';

export interface PerformanceTest {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly run: (computer: Computer) => Promise<void>;
}

export interface RunningTest {
  id: string;
  testDef: PerformanceTest;
  done: () => void;
  error: (error: Error) => void;
}

export interface PerformanceTestStore {
  performanceTestQueue: RunningTest[];
  queuePerformanceTest: (testId: string) => Promise<void>;
  runNext: () => void;
  fetchNext: () => undefined | RunningTest;
  running: RunningTest | undefined;
}
