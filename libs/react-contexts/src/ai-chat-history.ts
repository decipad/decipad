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

export interface AIChatHistoryType {
  readonly messages: Message[];
  readonly ratedResponses: RatedAIResponse[];
  readonly addMessage: (message: Message) => void;
  readonly deleteMessage: (messageId: string) => void;
  readonly clearMessages: () => void;
  readonly rateResponse: (messageId: string, rating: AIResponseRating) => void;
}

export const useAIChatHistory = create<AIChatHistoryType>()(
  persist(
    (set) => {
      return {
        messages: [],
        ratedResponses: [],
        addMessage: (message: Message) => {
          set((state) => ({ messages: [...state.messages, message] }));
        },
        deleteMessage: (messageId: string) => {
          set((state) => ({
            messages: state.messages.filter(
              (message) => message.id !== messageId
            ),
          }));
        },
        clearMessages: () => {
          set({ messages: [] });
        },
        rateResponse: (messageId: string, rating: AIResponseRating) => {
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

            const userMessageRef = state.messages.find(
              (message) => message.id === messageId
            )?.responseTo as string;

            const userMessage = state.messages.find(
              (message) => message.id === userMessageRef
            )?.text as string;

            const responseMessage = state.messages.find(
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
