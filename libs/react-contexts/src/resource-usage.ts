import { AssistantUsage } from '@decipad/interfaces';
import { create } from 'zustand';

const TOKENS_TO_CREDITS = 2_000;

type Resources = 'openai' | 'storage' | 'queries';

type ResourceUsage = {
  readonly used?: number | null;
  readonly limit?: number | null;
};

type ResourceUsageMap = {
  readonly [resource in Resources]: ResourceUsage;
};

type ResourceUsageStore = ResourceUsageMap & {
  updateAssistantUsage: (
    data: Pick<AssistantUsage, 'promptTokensUsed' | 'completionTokensUsed'>
  ) => void;
  updateAssistantLimit: (
    data: Pick<AssistantUsage, 'tokensLimit' | 'extraTokens'>
  ) => void;
  increaseAssistantLimit: (amount: number) => void;
  updateStorageUsage: (amount: number) => void;
  updateStorageLimit: (amount: number) => void;
  updateQueryUsage: (amount: number) => void;
  updateQueryLimit: (amount: number) => void;
};

/**
 * This store helps us keep track of resource usage in frontend-friendly units (credits).
 * All of the conversions are done here, to avoid having to do it in every component.
 */
export const useResourceUsage = create<ResourceUsageStore>((set) => ({
  openai: {
    used: null,
    limit: null,
  },
  storage: {
    used: null,
    limit: null,
  },
  queries: {
    used: null,
    limit: null,
  },
  updateAssistantUsage: (data) =>
    set((state) => ({
      ...state,
      openai: {
        ...state.openai,
        used: Math.floor(
          (data.promptTokensUsed + data.completionTokensUsed) /
            TOKENS_TO_CREDITS
        ),
      },
    })),
  updateAssistantLimit: (data) =>
    set((state) => ({
      ...state,
      openai: {
        ...state.openai,
        limit: data.tokensLimit + data.extraTokens,
      },
    })),
  increaseAssistantLimit: (amount) =>
    set((state) => ({
      ...state,
      openai: {
        ...state.openai,
        limit: state.openai.limit ?? 0 + amount,
      },
    })),
  updateStorageUsage: (amount) =>
    set((state) => ({
      ...state,
      storage: {
        ...state.storage,
        used: +amount.toFixed(2),
      },
    })),
  updateStorageLimit: (amount) =>
    set((state) => ({
      ...state,
      storage: {
        ...state.storage,
        limit: amount,
      },
    })),
  updateQueryUsage: (amount) =>
    set((state) => ({
      ...state,
      queries: {
        ...state.queries,
        used: amount,
      },
    })),
  updateQueryLimit: (amount) =>
    set((state) => ({
      ...state,
      queries: {
        ...state.queries,
        limit: amount,
      },
    })),
}));
