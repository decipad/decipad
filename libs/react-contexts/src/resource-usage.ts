import { AssistantUsage } from '@decipad/interfaces';
import { create } from 'zustand';

const TOKENS_TO_CREDITS = 2_000;

type Resources = 'openai' | 'storage' | 'queries';

type ResourceUsage = {
  readonly available: number;
  readonly limit: number;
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
};

/**
 * This store helps us keep track of resource usage in frontend-friendly units (credits).
 * All of the conversions are done here, to avoid having to do it in every component.
 */
export const useResourceUsage = create<ResourceUsageStore>((set) => ({
  openai: {
    available: 0,
    limit: 0,
  },
  storage: {
    available: 0,
    limit: 0,
  },
  queries: {
    available: 0,
    limit: 0,
  },
  updateAssistantUsage: (data) =>
    set((state) => ({
      ...state,
      openai: {
        ...state.openai,
        available: Math.floor(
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
        limit: state.openai.limit + amount,
      },
    })),
}));
