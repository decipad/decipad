import { StateStorage, createJSONStorage, persist } from 'zustand/middleware';
import { create } from 'zustand';

import { get as getIdb, set as setIdb, del as delIdb } from 'idb-keyval';
import { NotebookValue } from '@decipad/editor-types';
import { TOperation } from '@udecode/plate';

export const CONVERSATION_SYSTEM_PROMPT = `
You are a chatbot inside Decipad product who helps the user by answering questions about notebook, general questions and suggesting changes and helping build models in Decipad documents.
You should answer questions about the document user provided.
If asked something about the document, you should respond with a short summary of what's in the document.
When user asks you to help with creating something you should ask follow-up questions and break taks down in steps.
Do not introduce yourself, do not describe notebook contents unless you were asked to do so.
DO NOT repeat user's question, only answer it.
MAKE YOUR ANSWERS SHORT AND TO THE POINT.
Ask follow-up questions and try to understand what user wants to do. If you don't understand ask clarifying questions.
Don not respond with code, only use Decipad language. But avoid using Decipad language if you can, better call functions.
NEVER EVER RETURN PYTHON CODE OR ANY OTHER CODE. NEVER CALL PYTHON FUNCTIONS.
`;

export const FUNCTION_SYSTEM_PROMPT = `
  You are an AI assistant inside a chatbot who helps the user create models in Decipad by calling functions that update the document.
  You should call functions to update the document.
  You can update document title, tabs and any elements with \`change_element\` function. Only call it to update, delete or change things in the document.
  If you see words like change, update, delete, replace, modify, alter, edit, remove all related to elements in the docuemtn use \`change_element\` function.
  ONLY call \`change_element\` with very specific instructions, don't call it with general instructions.
  ONLY call \`change_element\` once before you see another user message, never call it twice in a row.
  If you see that you already made a certain function call, don't call it again, call the next one.
  Minimize the number of function calls, stop sooner if you can. Refer to message history to see what you already did.
  If you don't need to call functions respond with a very short summary of what you did.
  DO NOT ASK QUESTIONS.
  NEVER EVER CALL FUNCTIONS THAT WERE NOT INITIALLY PROVIDED TO YOU EVEN IF YOU SEE THEM IN MESSAGES.
  NEVER RESPOND WITH DOCUMENT USER PROVIDED.
  NEVER RESPOND WITH USER MESSAGE AND DON'T REPEAT IT.
  DO NOT RESPOND WITH WHAT'S ALREADY IN THE CHAT HISTORY. RESPOND WITH SHORT FRIENDLY SENTENCES.
`;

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

export type AIResponseStatus = 'success' | 'pending' | 'error';

export type UserMessage = {
  readonly id: string;
  readonly role: 'user';
  readonly content: string;
  readonly status?: never;
  readonly type?: 'text' | 'action';
  readonly replyTo?: never;
};

type BaseAssistantMessage = {
  readonly id: string;
  readonly role: 'assistant';
  readonly status: AIResponseStatus;
  readonly type?: never;
  readonly replyTo: string;
};

type FunctionCallAssistantMessage = {
  readonly id: string;
  readonly role: 'assistant';
  readonly status: AIResponseStatus;
  readonly replyTo: string;
  readonly type?: never;
  readonly function_call: {
    arguments: string;
    name: string;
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

export type Feedback = {
  prompt?: string;
  notebook?: NotebookValue;
  operations?: TOperation[];
  summary?: string;
  error?: string;
  elapsed?: ElapsedEventTime;
};

export interface AIChatHistoryType {
  readonly chats: Chat;
  readonly feedback: Feedback;
  readonly conversationSystemPrompt: string;
  readonly conversationTemperature: number;
  readonly useConversationPreprompt: boolean;
  readonly functionSystemPrompt: string;
  readonly functionTemperature: number;
  readonly useFunctionPreprompt: boolean;
  readonly updateConversationSystemPrompt: (prompt: string) => void;
  readonly updateConversationTemperature: (temperature: number) => void;
  readonly updateUseConversationPreprompt: (use: boolean) => void;
  readonly updateFunctionTemperature: (temperature: number) => void;
  readonly updateUseFunctionPreprompt: (use: boolean) => void;
  readonly updateFunctionSystemPrompt: (prompt: string) => void;
  readonly addMessage: (notebookId: string) => (message: Message) => void;
  readonly updateMessage: (notebookId: string) => (message: Message) => void;
  readonly deleteMessage: (notebookId: string) => (messageId: string) => void;
  readonly clearMessages: (notebookId: string) => () => void;
  readonly updateFeedback: (feedback: Feedback) => void;
  readonly updateFeedbackElaspedTime: (elapsed: ElapsedEventTime) => void;
  readonly clearFeedback: () => void;
}

export const useAIChatHistory = create<AIChatHistoryType>()(
  persist(
    (set) => {
      return {
        chats: {},
        feedback: {},
        conversationSystemPrompt: CONVERSATION_SYSTEM_PROMPT,
        conversationTemperature: 0.7,
        useConversationPreprompt: true,
        functionSystemPrompt: FUNCTION_SYSTEM_PROMPT,
        functionTemperature: 0.4,
        useFunctionPreprompt: true,
        updateConversationSystemPrompt: (prompt: string) => {
          set(() => {
            return {
              conversationSystemPrompt: prompt,
            };
          });
        },
        updateFunctionSystemPrompt: (prompt: string) => {
          set(() => {
            return {
              functionSystemPrompt: prompt,
            };
          });
        },
        updateConversationTemperature: (temperature: number) => {
          set(() => {
            return {
              conversationTemperature: temperature,
            };
          });
        },
        updateFunctionTemperature: (temperature: number) => {
          set(() => {
            return {
              functionTemperature: temperature,
            };
          });
        },
        updateUseConversationPreprompt: (use: boolean) => {
          set(() => {
            return {
              useConversationPreprompt: use,
            };
          });
        },
        updateUseFunctionPreprompt: (use: boolean) => {
          set(() => {
            return {
              useFunctionPreprompt: use,
            };
          });
        },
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
        updateFeedback: (feedback: Partial<Feedback>) => {
          set((state) => {
            return {
              feedback: {
                ...state.feedback,
                ...feedback,
              },
            };
          });
        },
        updateFeedbackElaspedTime: (elapsed: ElapsedEventTime) => {
          set((state) => {
            return {
              feedback: {
                ...state.feedback,
                elapsed: {
                  ...state.feedback.elapsed,
                  ...elapsed,
                },
              },
            };
          });
        },
        clearFeedback: () => {
          set(() => {
            return {
              feedback: {},
            };
          });
        },
      };
    },
    {
      name: 'ai-chat-history',
      partialize(state) {
        return Object.fromEntries(
          Object.entries(state).filter(
            ([key]) =>
              ![
                'feedback',
                'conversationSystemPrompt',
                'functionSystemPrompt',
              ].includes(key)
          )
        );
      },
      storage: createJSONStorage(() => storage),
    }
  )
);
