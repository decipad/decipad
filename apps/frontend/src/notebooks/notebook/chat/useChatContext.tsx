import { createContext, useContext, type ReactNode } from 'react';
import { UseChatHelpers } from '@ai-sdk/react';

export type ChatContextType = Omit<
  UseChatHelpers,
  'messages' | 'input' | 'experimental_resume' | 'isLoading' | 'id'
> & {
  addToolResult: ({
    toolCallId,
    result,
  }: {
    toolCallId: string;
    result: any;
  }) => void;
};

const ChatContext = createContext<ChatContextType | null>(null);

export function ChatProvider({
  children,
  value,
}: {
  children: ReactNode;
  value: ChatContextType;
}) {
  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChatContext() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChatContext must be used within a ChatProvider');
  }
  return context;
}
