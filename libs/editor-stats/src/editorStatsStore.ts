import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';

type ComputerStatsStore = {
  computeRequestTimeSamples: number[];
  computeRequestTimeMax?: number;
  computeRequestTimeMin?: number;
  computeRequestTimeAverage?: number;
  computeRequestTimeLast?: number;
  pushComputeRequest(timeMs: number): void;
  clear: () => void;
};

type ComputerStatsStoreSetter = (
  stats: ComputerStatsStore
) => Partial<ComputerStatsStore>;

const MAX_SAMPLE_RETENTION = 100;

const average = (numbers: number[]) => {
  if (average.length < 1) {
    return undefined;
  }
  let sum = 0;
  for (const n of numbers) {
    sum += n;
  }
  return sum / numbers.length;
};

const createComputerStats = (
  set: (fn: ComputerStatsStoreSetter) => void
): ComputerStatsStore => ({
  computeRequestTimeSamples: [],
  clear: () =>
    set((state) => ({
      ...state,
      computeRequestTimeSamples: [],
      computeRequestTimeMax: undefined,
      computeRequestTimeMin: undefined,
      computeRequestTimeAverage: undefined,
      computeRequestTimeLast: undefined,
    })),
  pushComputeRequest: (timeMs: number) => {
    set((state) => {
      const samples = state.computeRequestTimeSamples.concat(timeMs);
      return {
        computeRequestTimeLast: Math.round(timeMs),
        computeRequestTimeSamples: samples.slice(
          state.computeRequestTimeSamples.length >= MAX_SAMPLE_RETENTION ? 1 : 0
        ),
        computeRequestTimeMax: Math.round(
          Math.max(timeMs, state.computeRequestTimeMax ?? -Infinity)
        ),
        computeRequestTimeMin: Math.round(
          Math.min(timeMs, state.computeRequestTimeMin ?? Infinity)
        ),
        computeRequestTimeAverage: Math.round(average(samples) ?? 0),
      };
    });
  },
});

type StatsStore = ComputerStatsStore;

export const editorStatsStore = createStore<StatsStore>((set) => ({
  ...createComputerStats(set),
}));

export const useEditorStats = () => useStore(editorStatsStore);
