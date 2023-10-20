import { StateStorage, createJSONStorage, persist } from 'zustand/middleware';
import { create } from 'zustand';

import { get as getIdb, set as setIdb, del as delIdb } from 'idb-keyval';
import { NotebookValue } from '@decipad/editor-types';
import { TOperation } from '@udecode/plate';

const storage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    return (await getIdb(name)) || null;
  },
  setItem: async (name: string, value: string): Promise<void> => {
    await setIdb(name, value);
  },
  removeItem: async (name: string): Promise<void> => {
    await delIdb(name);
  },
};

// TODO: rename type property to status
export type AIResponseType = 'success' | 'pending' | 'error';

export type UserMessage = {
  readonly id: string;
  readonly role: 'user';
  readonly content: string;
  readonly type?: never;
  readonly replyTo?: never;
};

type BaseAssistantMessage = {
  readonly id: string;
  readonly role: 'assistant';
  readonly type: AIResponseType;
  readonly replyTo: string;
};

type FunctionCallAssistantMessage = {
  readonly id: string;
  readonly role: 'assistant';
  readonly type: AIResponseType;
  readonly replyTo: string;
  readonly function_call: {
    arguments: {};
    name: 'make_changes';
  };
};

export type ReplyAssistantMessage = BaseAssistantMessage & {
  readonly content: string;
};

export type AssistantMessage =
  | FunctionCallAssistantMessage
  | ReplyAssistantMessage;

export type Message = UserMessage | AssistantMessage;

type Chat = {
  readonly [notebookId: string]: Message[];
};

export type ElapsedEventTime = {
  [event: string]: number;
};

export type FeedbackData = {
  prompt?: string;
  notebook?: NotebookValue;
  operations?: TOperation[];
  summary?: string;
  error?: string;
  elapsed?: ElapsedEventTime;
};

type Feedback = {
  readonly [messageId: string]: FeedbackData;
};

export interface AIChatHistoryType {
  readonly chats: Chat;
  readonly feedback: Feedback;
  readonly addMessage: (notebookId: string) => (message: Message) => void;
  readonly updateMessage: (notebookId: string) => (message: Message) => void;
  readonly deleteMessage: (notebookId: string) => (messageId: string) => void;
  readonly clearMessages: (notebookId: string) => () => void;
  readonly updateFeedbackData: (
    messageId: string
  ) => (feedbackData: FeedbackData) => void;
  readonly updateFeedbackElaspedTime: (
    messageId: string
  ) => (elapsed: ElapsedEventTime) => void;
  readonly clearNotebookFeedbackData: (notebookId: string) => () => void;
  readonly deleteFeedbackData: (messageId: string) => () => void;
}

export const useAIChatHistory = create<AIChatHistoryType>()(
  persist(
    (set) => {
      return {
        chats: {},
        feedback: {},
        ratedResponses: [],
        addMessage: (notebookId: string) => (message: Message) => {
          set((state) => {
            if (!state.chats[notebookId]) {
              return {
                chats: {
                  ...state.chats,
                  [notebookId]: [message],
                },
              };
            }
            return {
              chats: {
                ...state.chats,
                [notebookId]: [...state.chats[notebookId], message],
              },
            };
          });
        },
        deleteMessage: (notebookId: string) => (messageId: string) => {
          set((state) => {
            if (!state.chats[notebookId]) {
              return state;
            }
            return {
              chats: {
                ...state.chats,
                [notebookId]: state.chats[notebookId].filter(
                  (message) => message.id !== messageId
                ),
              },
            };
          });
        },
        updateMessage: (notebookId: string) => (message: Message) => {
          set((state) => {
            if (!state.chats[notebookId]) {
              return state;
            }
            return {
              chats: {
                ...state.chats,
                [notebookId]: state.chats[notebookId].map((m) =>
                  m.id === message.id ? message : m
                ),
              },
            };
          });
        },
        clearMessages: (notebookId: string) => () => {
          set((state) => {
            if (!state.chats[notebookId]) {
              return state;
            }
            return {
              chats: {
                ...state.chats,
                [notebookId]: [],
              },
            };
          });
        },
        updateFeedbackData:
          (messageId: string) => (feedbackItem: Partial<FeedbackData>) => {
            set((state) => {
              return {
                feedback: {
                  ...state.feedback,
                  [messageId]: {
                    ...(state.feedback[messageId] || {}),
                    ...feedbackItem,
                  },
                },
              };
            });
          },
        updateFeedbackElaspedTime:
          (messageId: string) => (elapsed: ElapsedEventTime) => {
            set((state) => {
              const feedbackItem = state.feedback[messageId];
              if (!feedbackItem) {
                return state;
              }
              return {
                feedback: {
                  ...state.feedback,
                  [messageId]: {
                    ...feedbackItem,
                    elapsed: {
                      ...(feedbackItem.elapsed || {}),
                      ...elapsed,
                    },
                  },
                },
              };
            });
          },
        deleteFeedbackData: (messageId: string) => () => {
          set((state) => {
            const { [messageId]: _, ...rest } = state.feedback;
            return {
              feedback: rest,
            };
          });
        },
        clearNotebookFeedbackData: (notebookId: string) => () => {
          set((state) => {
            const messages = state.chats[notebookId];
            if (!messages) {
              return state;
            }
            const feedbackIds = messages
              .filter((message) => message.role === 'assistant')
              .map((message) => message.id);
            const { feedback } = state;
            const newFeedback = { ...feedback };
            feedbackIds.forEach((id) => {
              delete newFeedback[id];
            });
            return {
              feedback: newFeedback,
            };
          });
        },
      };
    },
    {
      name: 'ai-chat-history',
      storage: createJSONStorage(() => storage),
    }
  )
);
