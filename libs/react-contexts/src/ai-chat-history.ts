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
  readonly notebookId: string;
  readonly messages: Message[];
};

export interface AIChatHistoryType {
  readonly chats: Chat[];
  readonly ratedResponses: RatedAIResponse[];
  readonly addMessage: (notebookId: string, message: Message) => void;
  readonly deleteMessage: (notebookId: string, messageId: string) => void;
  readonly clearMessages: (notebookId: string) => void;
  readonly rateResponse: (
    notebookId: string,
    messageId: string,
    rating: AIResponseRating
  ) => void;
}

export const useAIChatHistory = create<AIChatHistoryType>()(
  persist(
    (set) => {
      return {
        chats: [],
        ratedResponses: [],
        addMessage: (notebookId: string, message: Message) => {
          set((state) => {
            const chatId = state.chats.find(
              (chat) => chat.notebookId === notebookId
            )?.notebookId;

            if (chatId) {
              return {
                chats: state.chats.map((chat) => {
                  if (chatId === notebookId) {
                    return {
                      ...chat,
                      messages: [...chat.messages, message],
                    };
                  }
                  return chat;
                }),
              };
            }

            return {
              chats: [
                ...state.chats,
                {
                  notebookId,
                  messages: [message],
                },
              ],
            };
          });
        },
        deleteMessage: (notebookId: string, messageId: string) => {
          set((state) => {
            const chatId = state.chats.find(
              (chat) => chat.notebookId === notebookId
            )?.notebookId;

            if (chatId) {
              return {
                chats: state.chats.map((chat) => {
                  if (chatId === notebookId) {
                    return {
                      ...chat,
                      messages: chat.messages.filter(
                        (message) => message.id !== messageId
                      ),
                    };
                  }
                  return chat;
                }),
              };
            }

            return state;
          });
        },
        clearMessages: (notebookId: string) => {
          set((state) => {
            const chatId = state.chats.find(
              (chat) => chat.notebookId === notebookId
            )?.notebookId;

            if (chatId) {
              return {
                chats: state.chats.map((chat) => {
                  if (chatId === notebookId) {
                    return {
                      ...chat,
                      messages: [],
                    };
                  }
                  return chat;
                }),
              };
            }

            return state;
          });
        },
        rateResponse: (
          notebookId: string,
          messageId: string,
          rating: AIResponseRating
        ) => {
          set((state) => {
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

            const foundChat = state.chats.find(
              (chat) => chat.notebookId === notebookId
            );

            if (!foundChat) {
              return state;
            }

            const userMessageRef = foundChat.messages.find(
              (message) => message.id === messageId
            )?.responseTo as string;

            const userMessage = foundChat.messages.find(
              (message) => message.id === userMessageRef
            )?.text as string;

            const responseMessage = foundChat.messages.find(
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
