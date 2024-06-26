import { create } from 'zustand';
import { PerformanceTestStore, RunningTest } from './types';
import { getDefined } from '@decipad/utils';
import { performanceTests } from '.';

export const usePerformanceTestStore = create<PerformanceTestStore>(
  (set, get) => ({
    running: undefined,
    performanceTestQueue: [],
    queuePerformanceTest: (testId: string) => {
      return new Promise<void>((resolve, reject) => {
        const newTest: RunningTest = {
          id: testId,
          done: resolve,
          error: reject,
          testDef: getDefined(
            performanceTests.find((t) => t.id === testId),
            'Performance test not found'
          ),
        };
        set((state) => ({
          performanceTestQueue: [...state.performanceTestQueue, newTest],
        }));
        get().runNext();
      });
    },
    fetchNext: () => {
      const next = get().performanceTestQueue[0];
      if (next != null) {
        set((state) => ({
          performanceTestQueue: state.performanceTestQueue.slice(1),
        }));
      }
      return next;
    },
    runNext: async () => {
      const { running } = get();
      if (running) {
        return;
      }

      const queue = get().performanceTestQueue;
      if (queue.length === 0) {
        return;
      }
      const test = get().fetchNext();
      if (test) {
        set({ running: test });
      }
    },
  })
);
