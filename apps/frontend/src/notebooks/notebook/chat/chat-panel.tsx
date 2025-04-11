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
import { useEffect, useState, type ComponentPropsWithoutRef } from 'react';
import { Message, useChat } from '@ai-sdk/react';
import { useNotebookWithIdState } from '@decipad/notebook-state';
import { useNotebookRoute } from '@decipad/routing';
import {
  APPROVAL,
  getToolsRequiringConfirmation,
} from 'libs/ai-shared/src/utils';
import { toolsRequiringConfirmation } from 'libs/ai-shared/src/tools';
import { useToolCalls } from './useToolCalls';
import { ChatAIContext } from './chat-ai-context';
import { Button } from 'libs/ui/src/ui/button';
import { Card } from 'libs/ui/src/ui/card';
import { Check } from 'lucide-react';
import { Loading, VoidBlock, cn } from '@decipad/ui';
import { ToolCallConfirmation } from './chat-ai-tools';
import { css, keyframes } from '@emotion/react';

// Define the pulse keyframe animation
const pulseKeyframes = keyframes`
  0% { opacity: .66; }
  50% { opacity: 0.15; }
  100% { opacity: .66; }
`;

// Update the pulse style to use the keyframes
const pulseStyle = css({
  animation: `${pulseKeyframes} 1s ease-in-out infinite`,
});

export function ChatPanel({
  className: _className,
  ...props
}: ComponentPropsWithoutRef<'div'>) {
  const [apiRouteURL, setApiRouteURL] = useState('');
  const [bearerToken, setBearerToken] = useState('');

  const [stringifyContext, aiContext] = useNotebookWithIdState(
    (s) => [s.stringifyContext, s.aiContext] as const
  );

  const { notebookId } = useNotebookRoute();
  const handleToolCall = useToolCalls();

  useEffect(() => {
    (async () => {
      const res = await fetch('/api/auth/token?for=ai');

      const token = await res.text();

      setBearerToken(token);

      const { chatStreamingURL } = await (await fetch('/api/ai/chat')).json();

      setApiRouteURL(chatStreamingURL);
    })();
  }, []);

  const {
    messages,
    input,
    setInput,
    append,
    status,
    stop,
    setMessages,
    addToolResult,
  } = useChat({
    api: `${apiRouteURL}?provider=openai&model=gpt-4o`,
    fetch: (url, options) => {
      return fetch(url, {
        ...options,
        headers: {
          ...options?.headers,
          Authorization: `Bearer ${bearerToken}`,
        },
      });
    },
    body: { notebookId },
    initialMessages: [
      { id: '2', content: 'Hi, how can I help you?', role: 'assistant' },
    ],
    maxSteps: 5,
    // TODO: fix this type
    onToolCall: handleToolCall as (args: any) => Promise<unknown | undefined>,
  });
  const toolsRequiringConfirmationKeys = getToolsRequiringConfirmation(
    toolsRequiringConfirmation
  );

  // To disable input while confirmation is pending
  const pendingToolCallConfirmation = messages.some((m: Message) =>
    m.parts?.some(
      (part) =>
        part.type === 'tool-invocation' &&
        part.toolInvocation.state === 'call' &&
        toolsRequiringConfirmationKeys.includes(part.toolInvocation.toolName)
    )
  );

  const handleSubmitMessage = () => {
    if (status === 'streaming') {
      return;
    }

    append(
      { content: input, role: 'user' },
      {
        data: {
          context: stringifyContext(),
          mode: aiContext.get('notebook-context') ? 'notebook' : 'data-mode',
        },
      }
    );

    setInput('');
  };

  const handleClearChat = () => {
    setMessages([]);
  };

  const isLoading = pendingToolCallConfirmation || status !== 'ready';

  return (
    <div
      className={cn([
        'flex-1 flex flex-col',
        'max-h-[100vh] -mt-12 pt-12', // Fix for scrollbar and compensate for the header
      ])}
      {...props}
    >
      <ChatMessageArea
        scrollButtonAlignment="center"
        className="w-full px-4 py-8 space-y-4"
      >
        {messages.map((message, index) => {
          const isLastMessage = index === messages.length - 1;
          if (message.role !== 'user') {
            return (
              <>
                <ChatMessage key={message.id} id={message.id}>
                  <div>
                    <ChatMessageAvatar
                      css={isLoading && isLastMessage && pulseStyle}
                    />
                  </div>
                  <div className="flex flex-col gap-4">
                    {!!message.parts.filter((p) => p.type !== 'text')
                      .length && (
                      <Card className="p-4 gap-1 bg-gray-50">
                        {message.parts.map((part) => {
                          switch (part.type) {
                            case 'tool-invocation':
                              const { toolInvocation } = part;
                              const { toolCallId, toolName, state, args } =
                                toolInvocation;

                              // render confirmation tool (client-side tool with user interaction)
                              if (
                                toolsRequiringConfirmationKeys.includes(
                                  toolName
                                ) &&
                                state === 'call'
                              ) {
                                let confirmationMessage;

                                switch (toolName) {
                                  case 'confirmSaveData':
                                  default:
                                    confirmationMessage = (
                                      <div className="flex flex-col gap-2">
                                        <div>
                                          Do you confirm the action{' '}
                                          <code className="font-mono text-xs bg-gray-100 p-1 rounded">
                                            {toolName}
                                          </code>{' '}
                                          with the following arguments?
                                        </div>
                                        <div className="flex flex-col gap-2 text-xs">
                                          {Object.entries(args).map(
                                            ([key, value]) => (
                                              <div key={key}>
                                                <strong>{key}</strong>:{' '}
                                                {value as any}
                                              </div>
                                            )
                                          )}
                                        </div>
                                      </div>
                                    );
                                }

                                return (
                                  <div className="flex flex-col gap-2">
                                    <div>{confirmationMessage}</div>
                                    <div className="flex gap-2 pt-2">
                                      <Button
                                        onClick={() =>
                                          addToolResult({
                                            toolCallId,
                                            result: APPROVAL.YES,
                                          })
                                        }
                                      >
                                        Yes
                                      </Button>
                                      <Button
                                        variant="destructive"
                                        onClick={() =>
                                          addToolResult({
                                            toolCallId,
                                            result: APPROVAL.NO,
                                          })
                                        }
                                      >
                                        No
                                      </Button>
                                    </div>
                                  </div>
                                );
                              } else {
                                switch (toolName) {
                                  case 'getData':
                                    return (
                                      <div className="flex items-center gap-2 text-sm flex-wrap">
                                        <Check className="size-4" /> Got the
                                        data for
                                        <code className="font-mono text-xs px-1 border rounded-sm">
                                          {args.varName}
                                        </code>
                                      </div>
                                    );

                                  case 'getSchema':
                                    return (
                                      <div className="flex items-center gap-2 text-sm flex-wrap">
                                        {state === 'call' ? (
                                          <Loading width={16} height={16} />
                                        ) : (
                                          <Check className="size-4" />
                                        )}
                                        Get the schema for
                                        {args.tableNames.map((x: string) => (
                                          <code
                                            className="font-mono text-xs px-1 border rounded-sm"
                                            key={x}
                                          >
                                            {x}
                                          </code>
                                        ))}
                                      </div>
                                    );

                                  default:
                                    return (
                                      <div>
                                        <div className="flex items-center gap-2 text-sm flex-wrap">
                                          <Check className="size-4" />
                                          Calling {toolName}
                                        </div>
                                        {/* <div className="text-gray-500 text-sm ml-8">
                                      Params: {JSON.stringify(args)}
                                    </div> */}
                                      </div>
                                    );
                                }
                              }
                          }

                          return null;
                        })}
                      </Card>
                    )}

                    <ChatMessageContent content={message.content} />
                  </div>
                </ChatMessage>
              </>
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
        {/* Show loading animation when the message is submitted and the last message is not an assistant message */}
        {status === 'submitted' &&
          messages.length > 0 &&
          messages[messages.length - 1].role !== 'assistant' && (
            <div>
              <ChatMessageAvatar css={isLoading && pulseStyle} />
            </div>
          )}
      </ChatMessageArea>

      <VoidBlock dontPreventDefault>
        <div className="flex flex-col gap-2 px-2 py-2 max-w-2xl mx-auto w-full">
          <ChatInput
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
            }}
            onSubmit={handleSubmitMessage}
            loading={isLoading}
            onStop={stop}
          >
            <div className="flex justify-between w-full mb-2">
              <ChatAIContext className="self-start relative z-10" />
            </div>

            <div className="flex w-full items-start">
              <div className="border rounded-full size-6 flex items-center justify-center mt-0.5">
                <ToolCallConfirmation className="ml-auto relative z-10" />
              </div>

              <ChatInputTextArea placeholder="Type a message..." />
            </div>

            <div className="flex gap-0 flex-row-reverse">
              <ChatInputSubmit />
              <Button variant="link" size="sm" onClick={handleClearChat}>
                Clear
              </Button>
            </div>
          </ChatInput>
        </div>
      </VoidBlock>
    </div>
  );
}
