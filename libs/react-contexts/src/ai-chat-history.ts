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

export type MessageType = 'message' | 'event' | 'error';

export interface BaseMessage extends ChatCompletionMessage {
  readonly id: string;
  readonly type: MessageType;
  readonly groupId?: string;
  readonly replyTo?: string | null;
  readonly timestamp?: number;
}

export interface UserMessage extends BaseMessage {
  readonly role: 'user';
  readonly content: string;
  readonly type: 'message';
  readonly replyTo?: never;
  readonly groupId?: never;
  readonly function_call?: never;
}

export interface EventMessage extends BaseMessage {
  readonly role: 'assistant' | 'function';
  readonly content: string | null;
  readonly type: 'event';
  readonly replyTo: string | null;
  readonly groupId?: string;
}

export interface ErrorMessage extends BaseMessage {
  readonly role: 'user' | 'assistant' | 'function';
  readonly content: string | null;
  readonly type: 'error';
  readonly replyTo?: never;
  readonly groupId?: never;
}

export interface AssistantMessage extends BaseMessage {
  readonly role: 'assistant' | 'function';
  readonly content: string | null;
  readonly type: 'message';
  readonly replyTo: string | null;
  readonly groupId?: never;
}

export type Message =
  | UserMessage
  | AssistantMessage
  | EventMessage
  | ErrorMessage;

type Chat = {
  readonly [notebookId: string]: Message[];
};

export interface AIChatHistoryStoreType {
  readonly chats: Chat;
  readonly addMessage: (notebookId: string) => (message: Message) => void;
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
                [notebookId]: [
                  ...(state.chats[notebookId] || []),
                  { ...message, timestamp: Date.now() },
                ],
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
