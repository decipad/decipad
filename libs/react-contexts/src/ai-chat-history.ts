import { persist } from 'zustand/middleware';
import { create } from 'zustand';

export type Rate = 'like' | 'dislike';

export type RatedResponse = {
  readonly messageId: string;
  readonly originalMessage: string;
  readonly responseMessage: string;
  readonly rating: Rate;
};

export type Message = {
  readonly id: string;
  readonly role: 'user' | 'assistant';
  readonly text: string;
};

export type ResponseMessage = Message & {
  readonly responseTo?: string;
  readonly hasInsertActions?: boolean;
};

export type StoredMessage = ResponseMessage;

export interface AIChatHistoryType {
  readonly messages: StoredMessage[];
  readonly ratedResponses: RatedResponse[];
  readonly addMessage: (message: StoredMessage) => void;
  readonly clearMessages: () => void;
  readonly rateResponse: (messageId: string, rating: Rate) => void;
}

export const useAIChatHistory = create<AIChatHistoryType>()(
  persist(
    (set) => {
      return {
        messages: [],
        ratedResponses: [],
        addMessage: (message: StoredMessage) => {
          set((state) => ({ messages: [...state.messages, message] }));
        },
        clearMessages: () => {
          set({ messages: [] });
        },
        rateResponse: (messageId: string, rating: Rate) => {
          set((state) => {
            if (
              state.ratedResponses.some(
                (response) => response.messageId === messageId
              )
            ) {
              return {
                ratedResponses: state.ratedResponses.map((response) => {
                  if (response.messageId === messageId) {
                    return {
                      ...response,
                      rating,
                    };
                  }
                  return response;
                }),
              };
            }
            const originalMessageRef = state.messages.find(
              (message) => message.id === messageId
            )?.responseTo as string;

            const originalMessage = state.messages.find(
              (message) => message.id === originalMessageRef
            )?.text as string;

            const responseMessage = state.messages.find(
              (message) => message.id === messageId
            )?.text as string;
            return {
              ratedResponses: [
                ...state.ratedResponses,
                {
                  messageId,
                  originalMessage,
                  responseMessage,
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
