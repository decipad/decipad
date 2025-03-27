'use client';
import {
  ChatInput,
  ChatInputSubmit,
  ChatInputTextArea,
} from 'libs/ui/src/ui/chat-input';
import {
  ChatMessage,
  ChatMessageAvatar,
  ChatMessageContent,
} from 'libs/ui/src/ui/chat-message';
import { ChatMessageArea } from 'libs/ui/src/ui/chat-message-area';
import type { ComponentPropsWithoutRef } from 'react';
import { useChat } from '@ai-sdk/react';

export function Chat({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  const { messages, input, setInput, append, isLoading, stop } = useChat({
    api: 'https://i3quaiqsqx3fupsblasxu3proy0rvasc.lambda-url.eu-west-2.on.aws/?provider=openai&model=gpt-4o-mini',
    initialMessages: [
      {
        id: '2',
        content: "I'd be happy to help you. What's the question?",
        role: 'assistant',
      },
    ],
    maxSteps: 10,
  });

  const handleSubmitMessage = () => {
    if (isLoading) {
      return;
    }
    append({ content: input, role: 'user' });
    setInput('');
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto" {...props}>
      <ChatMessageArea scrollButtonAlignment="center">
        <div className="max-w-2xl mx-auto w-full px-4 py-8 space-y-4">
          {messages.map((message) => {
            if (message.role !== 'user') {
              return (
                <ChatMessage key={message.id} id={message.id}>
                  <ChatMessageAvatar />
                  <ChatMessageContent content={message.content} />
                </ChatMessage>
              );
            }
            return (
              <ChatMessage
                key={message.id}
                id={message.id}
                variant="bubble"
                type="outgoing"
              >
                <ChatMessageContent content={message.content} />
              </ChatMessage>
            );
          })}
        </div>
      </ChatMessageArea>
      <div className="px-2 py-4 max-w-2xl mx-auto w-full">
        <ChatInput
          value={input}
          onChange={(event) => {
            setInput(event.target.value);
          }}
          onSubmit={handleSubmitMessage}
          loading={isLoading}
          onStop={stop}
        >
          <ChatInputTextArea placeholder="Type a message..." />
          <ChatInputSubmit />
        </ChatInput>
      </div>
    </div>
  );
}
