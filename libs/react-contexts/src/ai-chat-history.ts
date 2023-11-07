import { StateStorage, createJSONStorage, persist } from 'zustand/middleware';
import { ChatCompletionMessage } from 'openai/resources';
import { create } from 'zustand';

import { get as getIdb, set as setIdb, del as delIdb } from 'idb-keyval';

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

export type AssistantResponseType = 'message' | 'event' | 'error';

export interface BaseMessage extends ChatCompletionMessage {
  readonly id: string;
  readonly type?: AssistantResponseType;
  readonly replyTo?: string | null;
}

export interface UserMessage extends BaseMessage {
  readonly role: 'user';
  readonly content: string;
  readonly type?: never;
  readonly replyTo?: never;
  readonly function_call?: never;
}

export interface AssistantMessage extends BaseMessage {
  readonly role: 'assistant';
  readonly content: string | null;
  readonly type: AssistantResponseType;
  readonly replyTo: string | null;
}

export interface FunctionMessage extends BaseMessage {
  readonly role: 'function';
  readonly content: null;
  readonly type?: never;
  readonly replyTo?: never;
}

export type Message = UserMessage | AssistantMessage | FunctionMessage;

type Chat = {
  readonly [notebookId: string]: Message[];
};

export interface AIChatHistoryStoreType {
  readonly chats: Chat;
  readonly addMessage: (notebookId: string) => (message: Message) => void;
  readonly updateAssistantMessage: (
    notebookId: string
  ) => (id: string, message: Partial<AssistantMessage>) => void;
  readonly deleteMessage: (notebookId: string) => (messageId: string) => void;
  readonly clearMessages: (notebookId: string) => () => void;
}

export const useAIChatHistory = create<AIChatHistoryStoreType>()(
  persist(
    (set) => {
      return {
        chats: {},
        addMessage: (notebookId: string) => (message: Message) => {
          set((state) => {
            return {
              chats: {
                ...state.chats,
                [notebookId]: [...(state.chats[notebookId] || []), message],
              },
            };
          });
        },
        updateAssistantMessage:
          (notebookId: string) =>
          (id: string, message: Partial<AssistantMessage>) => {
            set((state) => {
              return {
                chats: {
                  ...state.chats,
                  [notebookId]: state.chats[notebookId].map((m) =>
                    m.id === id && m.role === 'assistant'
                      ? { ...m, ...message }
                      : m
                  ),
                },
              };
            });
          },
        deleteMessage: (notebookId: string) => (messageId: string) => {
          set((state) => {
            return {
              chats: {
                ...state.chats,
                [notebookId]: state.chats[notebookId].filter(
                  (m) => m.id !== messageId
                ),
              },
            };
          });
        },
        clearMessages: (notebookId: string) => () => {
          set((state) => {
            return {
              chats: {
                ...state.chats,
                [notebookId]: [],
              },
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
