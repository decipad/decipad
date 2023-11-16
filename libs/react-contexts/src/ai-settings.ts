import { persist } from 'zustand/middleware';
import { create } from 'zustand';

export const DEFAULT_ASK_MODE_SYSTEM_PROMPT = `
You are a chatbot inside Decipad prodcut.
You have access to markdown representation of a document user is working on.
Answers questions and provide useful information about the document.
Answer general questions if asked.
`;

export const DEFAULT_CREATE_MODE_SYSTEM_PROMPT = `
Generate variable names only in PascalCase.
`;

export const DEFAULT_AI_CONFIG = {
  askMode: {
    systemPrompt: DEFAULT_ASK_MODE_SYSTEM_PROMPT,
    temperature: 0.7,
    usePretrainedModel: false,
    maxTokens: 500,
  },
  createMode: {
    systemPrompt: DEFAULT_CREATE_MODE_SYSTEM_PROMPT,
    temperature: 0.1,
    usePretrainedModel: false,
    maxTokens: 120,
  },
  assistMode: {
    systemPrompt: DEFAULT_ASK_MODE_SYSTEM_PROMPT,
    temperature: 0.6,
    usePretrainedModel: false,
    maxTokens: 200,
  },
};

export type AIMode = 'ask' | 'create' | 'assist';

export type AIModeConfig = {
  readonly systemPrompt: string;
  readonly temperature: number;
  readonly usePretrainedModel: boolean;
  readonly maxTokens: number;
};

export type AIConfig = {
  readonly askMode: AIModeConfig;
  readonly createMode: AIModeConfig;
  readonly assistMode: AIModeConfig;
};

export interface AISettingsStoreType {
  readonly aiMode: AIMode;
  readonly generatingChatResponse: boolean;
  readonly generatingNotebookChanges: boolean;
  readonly shouldStopGeneratingChatResponse: boolean;
  readonly aiConfig: AIConfig;
  readonly setAIMode: (mode: AIMode) => void;
  readonly setGeneratingChatResponse: (value: boolean) => void;
  readonly setGeneratingNotebookChanges: (value: boolean) => void;
  readonly setShouldStopGeneratingChatResponse: (value: boolean) => void;
  readonly setAIConfig: (config: Partial<AIConfig>) => void;
  readonly resetAIConfig: () => void;
}

export const useAISettings = create<AISettingsStoreType>()(
  persist(
    (set) => {
      return {
        aiMode: 'ask',
        aiConfig: DEFAULT_AI_CONFIG,
        shouldStopGeneratingChatResponse: false,
        generatingChatResponse: false,
        generatingNotebookChanges: false,
        setAIMode: (mode: AIMode) => {
          set(() => {
            return {
              aiMode: mode,
            };
          });
        },
        setGeneratingChatResponse: (value: boolean) => {
          set(() => {
            return {
              generatingChatResponse: value,
            };
          });
        },
        setGeneratingNotebookChanges: (value: boolean) => {
          set(() => {
            return {
              generatingNotebookChanges: value,
            };
          });
        },
        setShouldStopGeneratingChatResponse: (value: boolean) => {
          set(() => {
            return {
              shouldStopGeneratingChatResponse: value,
            };
          });
        },
        setAIConfig: (config: Partial<AIConfig>) => {
          set((state) => {
            return {
              aiConfig: {
                ...state.aiConfig,
                ...config,
              },
            };
          });
        },
        resetAIConfig: () => {
          set(() => {
            return {
              aiConfig: DEFAULT_AI_CONFIG,
            };
          });
        },
      };
    },
    {
      name: 'ai-settings',
    }
  )
);
