import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import { ComputerStat } from '@decipad/computer';

export interface DataViewStat {
  computeLayoutElapsedTime: number;
}

type ComputerStatsStore = {
  computerStatSamples: ComputerStat[];
  computeRequestTimeMax?: number;
  computeRequestTimeMin?: number;
  computeRequestTimeAverage?: number;
  computeRequestTimeLast?: number;
  pushComputerStat(stats: ComputerStat): void;
  pushDataViewStat(stats: DataViewStat): void;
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
  computerStatSamples: [],

  pushComputerStat: (stats) => {
    const { elapsedMs = 0 } = stats;
    set((state) => {
      const samples = state.computerStatSamples.concat(stats);
      return {
        ...state,
        computeRequestTimeLast: Math.round(elapsedMs),
        computerStatSamples: samples.slice(
          state.computerStatSamples.length >= MAX_SAMPLE_RETENTION ? 1 : 0
        ),
        computeRequestTimeMax: Math.round(
          Math.max(elapsedMs, state.computeRequestTimeMax ?? -Infinity)
        ),
        computeRequestTimeMin: Math.round(
          Math.min(elapsedMs, state.computeRequestTimeMin ?? Infinity)
        ),
        computeRequestTimeAverage: Math.round(
          average(samples.map((sample) => sample.elapsedMs ?? 0)) ?? 0
        ),
      };
    });
  },

  pushDataViewStat: (stats) => {
    set((state) => {});
  },
});

type StatsStore = ComputerStatsStore;

export const editorStatsStore = createStore<StatsStore>((set) => ({
  ...createComputerStats(set),
}));

export const useEditorStats = () => useStore(editorStatsStore);
