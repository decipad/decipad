import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';

interface ComputeRequestStats {
  elapsedMs: number;
  newBlockCount: number;
}

type ComputerStatsStore = {
  computeRequestSamples: ComputeRequestStats[];
  computeRequestTimeMax?: number;
  computeRequestTimeMin?: number;
  computeRequestTimeAverage?: number;
  computeRequestTimeLast?: number;
  pushComputeRequest(stats: ComputeRequestStats): void;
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
  computeRequestSamples: [],
  clear: () =>
    set((state) => ({
      ...state,
      computeRequestTimeSamples: [],
      computeRequestTimeMax: undefined,
      computeRequestTimeMin: undefined,
      computeRequestTimeAverage: undefined,
      computeRequestTimeLast: undefined,
    })),
  pushComputeRequest: (stats) => {
    const { elapsedMs } = stats;
    set((state) => {
      const samples = state.computeRequestSamples.concat(stats);
      return {
        computeRequestTimeLast: Math.round(elapsedMs),
        computeRequestSamples: samples.slice(
          state.computeRequestSamples.length >= MAX_SAMPLE_RETENTION ? 1 : 0
        ),
        computeRequestTimeMax: Math.round(
          Math.max(elapsedMs, state.computeRequestTimeMax ?? -Infinity)
        ),
        computeRequestTimeMin: Math.round(
          Math.min(elapsedMs, state.computeRequestTimeMin ?? Infinity)
        ),
        computeRequestTimeAverage: Math.round(
          average(samples.map((sample) => sample.elapsedMs)) ?? 0
        ),
      };
    });
  },
});

type StatsStore = ComputerStatsStore;

export const editorStatsStore = createStore<StatsStore>((set) => ({
  ...createComputerStats(set),
}));

export const useEditorStats = () => useStore(editorStatsStore);
