import { persist } from 'zustand/middleware';
import { create } from 'zustand';

export type AIResponseRating = 'like' | 'dislike';

export type RatedAIResponseBody = {
  userMessage: string;
  responseMessage: string;
};

export type RatedAIResponse = {
  readonly messageId: string;
  readonly body: RatedAIResponseBody;
  readonly rating: AIResponseRating;
};

// ? This is just my guess at how it could be implemented
type MessageAction = {
  readonly type: 'insert' | 'replace';
  readonly text: string;
};

export type Message =
  | {
      readonly id: string;
      readonly role: 'user';
      readonly text: string;
      readonly responseTo?: never;
      readonly actions?: never;
    }
  | {
      readonly id: string;
      readonly role: 'assistant';
      readonly text: string;
      readonly responseTo: string;
      readonly actions: MessageAction[];
    };

type Chat = {
  readonly [key: string]: Message[];
};

export interface AIChatHistoryType {
  readonly chats: Chat;
  readonly ratedResponses: RatedAIResponse[];
  readonly addMessage: (notebookId: string) => (message: Message) => void;
  readonly deleteMessage: (notebookId: string) => (messageId: string) => void;
  readonly clearMessages: (notebookId: string) => () => void;
  readonly rateResponse: (
    notebookId: string
  ) => (messageId: string, rating: AIResponseRating) => void;
}

export const useAIChatHistory = create<AIChatHistoryType>()(
  persist(
    (set) => {
      return {
        chats: {},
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
        rateResponse:
          (notebookId: string) =>
          (messageId: string, rating: AIResponseRating) => {
            set((state) => {
              const isAlreadyRatedWithSameRating = state.ratedResponses.some(
                (response) =>
                  response.messageId === messageId && response.rating === rating
              );

              if (isAlreadyRatedWithSameRating) {
                return {
                  ratedResponses: state.ratedResponses.filter(
                    (response) =>
                      response.messageId !== messageId ||
                      response.rating !== rating
                  ),
                };
              }

              const isAlreadyRated = state.ratedResponses.some(
                (response) => response.messageId === messageId
              );

              const updatedRatedResponses = state.ratedResponses.map(
                (response) => {
                  if (response.messageId === messageId) {
                    return {
                      ...response,
                      rating,
                    };
                  }
                  return response;
                }
              );

              if (isAlreadyRated) {
                return {
                  ratedResponses: updatedRatedResponses,
                };
              }

              const userMessageRef = state.chats[notebookId]?.find(
                (message) => message.id === messageId
              )?.responseTo as string;

              const userMessage = state.chats[notebookId]?.find(
                (message) => message.id === userMessageRef
              )?.text as string;

              const responseMessage = state.chats[notebookId]?.find(
                (message) => message.id === messageId
              )?.text as string;

              const body: RatedAIResponseBody = {
                userMessage,
                responseMessage,
              };

              return {
                ratedResponses: [
                  ...state.ratedResponses,
                  {
                    messageId,
                    body,
                    rating,
                  },
                ],
              };
            });
          },
      };
    },
    {
      name: 'ai-chat-history',
      skipHydration: true,
    }
  )
);
