import { Computer } from '@decipad/computer-interfaces';

export interface PerformanceTest {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly run: (computer: Computer) => Promise<void>;
}
