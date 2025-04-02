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
import {
  getNotebookIntegrationStore,
  useNotebookWithIdState,
} from '@decipad/notebook-state';
import { useNavigate } from 'react-router-dom';
import { createFormulaEditor } from '../DataMode';
import { useNotebookRoute } from '@decipad/routing';
import { useComputer } from '@decipad/editor-hooks';
import { assert } from '@decipad/utils';
import { DataLakeRunner } from '@decipad/notebook-tabs';
import { Result } from '@decipad/language-interfaces';
import { all } from '@decipad/generator-utils';
import {
  APPROVAL,
  getToolsRequiringConfirmation,
} from 'libs/ai-shared/src/utils';
import { toolsRequiringConfirmation } from 'libs/ai-shared/src/tools';
import { useToolCalls } from './useToolCalls';

export function ChatPanel({
  className: _className,
  ...props
}: ComponentPropsWithoutRef<'div'>) {
  const [apiRouteURL, setApiRouteURL] = useState('');
  const [bearerToken, setBearerToken] = useState('');

  const stringifyAiContext = useNotebookWithIdState((s) => s.stringifyContext);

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
    api: `${apiRouteURL}?provider=openai&model=gpt-4o-mini`,
    fetch: (url, options) => {
      return fetch(url, {
        ...options,
        headers: {
          ...options?.headers,
          Authorization: `Bearer ${bearerToken}`,
        },
      });
    },
    body: {
      notebookId,
    },
    initialMessages: [
      {
        id: '2',
        content: "I'd be happy to help you. What's the question?",
        role: 'assistant',
      },
    ],
    maxSteps: 5,
    onToolCall: handleToolCall,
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

  const [systemMessage, setSystemMessages] = useState<Message>();

  useEffect(() => {
    if (!systemMessage) return;

    setMessages((m) => {
      if (m[m.length - 1].role !== 'system') {
        return [...m.slice(0, -1), systemMessage];
      }
      return m;
    });
  }, [setMessages, systemMessage]);

  const handleSubmitMessage = () => {
    if (status === 'streaming') {
      return;
    }

    append(
      { content: input, role: 'user' },
      { data: { context: stringifyAiContext() } }
    );

    setInput('');
  };

  return (
    <div className="flex-1 flex flex-col flex-1 overflow-y-auto" {...props}>
      <ChatMessageArea scrollButtonAlignment="center">
        <div className="max-w-2xl mx-auto w-full px-4 py-8 space-y-4">
          {messages.map((message) => {
            if (message.role !== 'user') {
              return (
                <>
                  {message.parts?.map((part, i) => {
                    switch (part.type) {
                      case 'tool-invocation':
                        const toolInvocation = part.toolInvocation;
                        const toolCallId = toolInvocation.toolCallId;
                        const dynamicInfoStyles =
                          'font-mono bg-gray-100 p-1 text-sm';

                        // render confirmation tool (client-side tool with user interaction)
                        if (
                          toolsRequiringConfirmationKeys.includes(
                            toolInvocation.toolName
                          ) &&
                          toolInvocation.state === 'call'
                        ) {
                          return (
                            <div key={toolCallId} className="text-gray-500">
                              Run{' '}
                              <span className={dynamicInfoStyles}>
                                {toolInvocation.toolName}
                              </span>{' '}
                              with args:{' '}
                              <span className={dynamicInfoStyles}>
                                {JSON.stringify(toolInvocation.args)}
                              </span>
                              <div className="flex gap-2 pt-2">
                                <button
                                  className="px-4 py-2 font-bold text-white bg-blue-500 rounded hover:bg-blue-700"
                                  onClick={() =>
                                    addToolResult({
                                      toolCallId,
                                      result: APPROVAL.YES,
                                    })
                                  }
                                >
                                  Yes
                                </button>
                                <button
                                  className="px-4 py-2 font-bold text-white bg-red-500 rounded hover:bg-red-700"
                                  onClick={() =>
                                    addToolResult({
                                      toolCallId,
                                      result: APPROVAL.NO,
                                    })
                                  }
                                >
                                  No
                                </button>
                              </div>
                            </div>
                          );
                        } else {
                          return (
                            <ChatMessage key={toolCallId} id={toolCallId}>
                              <ChatMessageAvatar />
                              <div className="rounded border p-2 bg-gray-50">
                                <div className="text-gray-500 text-sm">
                                  Tool Called: {toolInvocation.toolName}
                                </div>
                                <div className="text-gray-500 text-xs">
                                  Params: {JSON.stringify(toolInvocation.args)}
                                </div>
                              </div>
                            </ChatMessage>
                          );
                        }
                    }
                  })}
                  <ChatMessage key={message.id} id={message.id}>
                    <ChatMessageAvatar />
                    <ChatMessageContent content={message.content} />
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
        </div>
      </ChatMessageArea>
      <div className="px-2 py-2 max-w-2xl mx-auto w-full">
        <ChatInput
          value={input}
          onChange={(event) => {
            setInput(event.target.value);
          }}
          onSubmit={handleSubmitMessage}
          loading={pendingToolCallConfirmation || status === 'streaming'}
          onStop={stop}
        >
          <ChatInputTextArea placeholder="Type a message..." />
          <ChatInputSubmit />
          <button
            onClick={() => {
              setMessages([]);
            }}
          >
            Clear
          </button>
          <button
            onClick={() => {
              console.log('🚀 ~ onClick ~ notebookId:', notebookId);
              const integration =
                getNotebookIntegrationStore(notebookId).getState();

              assert(integration.type === 'set', 'Integration is not set');

              assert(
                integration.runner instanceof DataLakeRunner,
                'Integration is not a DataLakeRunner'
              );

              setSystemMessages({
                id: '1',
                role: 'system',
                content: `
The user is seeing this in the UI:
## Query
${integration.runner.options.runner.query}`,
              });
            }}
          >
            Set system message
          </button>
        </ChatInput>
      </div>
    </div>
  );
}
