import { timeout } from '@decipad/utils';
import { PerformanceTest } from './types';

export const testPerformanceTest: PerformanceTest = {
  id: 'test-performance-test',
  title: 'Bogus Performance test',
  description: 'Does nothing.',
  run: () => timeout(1000),
};
