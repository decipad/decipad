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
import {
  Brain,
  ChartLine,
  ChartPie,
  BarChart,
  Check,
  Database,
  Lightbulb,
  Table,
  Text,
} from 'lucide-react';
import { VoidBlock, cn } from '@decipad/ui';
import { ToolCallConfirmation } from './chat-ai-tools';
import { css, keyframes } from '@emotion/react';
import { ToolCallStatus } from './tool-call-status';
import { JSONValue } from 'ai';
import { Number as NumberIcon } from 'libs/ui/src/icons';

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
    // api: `${apiRouteURL}?provider=openai&model=gpt-4o`,
    api: `${apiRouteURL}?provider=openai&model=gpt-4.1-mini`,
    // api: `${apiRouteURL}?provider=groq&model=deepseek-r1-distill-llama-70b`,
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
    maxSteps: 15,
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
        {messages.map((message) => {
          if (message.role !== 'user') {
            const toolsByOtherAgents = message.annotations
              ?.filter((x) => Array.isArray(x))
              .map((x) =>
                // Make sure the object has a type property
                x?.filter((y) => y && typeof y === 'object' && 'type' in y)
              );

            const allTools = [
              ...(message.parts.length ? message.parts : []),
              ...(toolsByOtherAgents?.length ? toolsByOtherAgents : []),
            ];

            return (
              <>
                <ChatMessage key={message.id} id={message.id}>
                  <div className="flex flex-col gap-4 pl-1 pr-[10%]">
                    {!!message.parts.length &&
                      allTools.filter(Boolean).map((part, index) => {
                        if (!part) return null;
                        if (!('type' in part)) return null;

                        switch (part.type) {
                          case 'text':
                            return (
                              <ChatMessageContent
                                key={`part.text ${index}`}
                                className="pl-1 pt-2"
                                content={part.text}
                              />
                            );

                          case 'tool-invocation':
                            const { toolInvocation } = part;
                            if (!toolInvocation) return null;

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
                                    <div className="flex flex-col gap-2 p-2 mb-2 rounded-md bg-gray-50">
                                      <div>
                                        <div className="flex items-center gap-2 text-sm flex-wrap">
                                          <Check className="size-4" />
                                          Calling {toolName}
                                        </div>
                                      </div>
                                      <div className="flex flex-col gap-2 text-xs">
                                        {Object.entries(args).map(
                                          ([key, value]) => (
                                            <div key={key}>
                                              <strong>{key}</strong>:{' '}
                                              {/* TODO: fix this type */}
                                              {value as any}{' '}
                                            </div>
                                          )
                                        )}
                                      </div>
                                    </div>
                                  );
                              }

                              return (
                                <Card className="flex flex-col gap-2 p-2 mb-2 rounded-md bg-gray-50">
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
                                </Card>
                              );
                            } else {
                              switch (toolName) {
                                case 'fetchDataQuery':
                                case 'getData':
                                  return (
                                    <ToolCallStatus
                                      addToolResult={addToolResult}
                                      toolCallId={toolCallId}
                                      className="-mb-3"
                                      state={state}
                                      icon={Table}
                                      successMessage={
                                        (args.varName && (
                                          <>
                                            Got the data for
                                            <code className="font-mono px-1 border rounded-sm">
                                              {args.varName}
                                            </code>
                                          </>
                                        )) ||
                                        'Got the data'
                                      }
                                      loadingMessage="Getting data..."
                                    />
                                  );

                                case 'getTableSchema':
                                  return (
                                    <ToolCallStatus
                                      addToolResult={addToolResult}
                                      toolCallId={toolCallId}
                                      className="-mb-3"
                                      state={state}
                                      icon={Database}
                                      successMessage={
                                        <>
                                          Got the schema for
                                          {args.tableNames.map((x: string) => (
                                            <code
                                              className="font-mono px-1 border rounded-sm"
                                              key={x}
                                            >
                                              {x}
                                            </code>
                                          ))}
                                        </>
                                      }
                                      loadingMessage="Getting schema..."
                                    />
                                  );
                                case 'appendMetric':
                                  return (
                                    <ToolCallStatus
                                      addToolResult={addToolResult}
                                      toolCallId={toolCallId}
                                      className="-mb-3"
                                      icon={NumberIcon}
                                      state={state}
                                      successMessage={`Added metric for ${args.caption}`}
                                      loadingMessage="Adding metric..."
                                    />
                                  );
                                case 'appendText':
                                  return (
                                    <ToolCallStatus
                                      addToolResult={addToolResult}
                                      toolCallId={toolCallId}
                                      className="-mb-3"
                                      icon={Text}
                                      state={state}
                                      successMessage={`Added text`}
                                      loadingMessage="Adding text..."
                                    />
                                  );
                                case 'think':
                                  return (
                                    <ToolCallStatus
                                      addToolResult={addToolResult}
                                      toolCallId={toolCallId}
                                      className="-mb-3"
                                      icon={Brain}
                                      state={state}
                                      successMessage={
                                        <div
                                          className="whitespace-nowrap overflow-hidden text-ellipsis max-w-[320px]"
                                          title={args.thought}
                                        >
                                          {args.thought}
                                        </div>
                                      }
                                      loadingMessage="Thinking..."
                                    />
                                  );
                                case 'appendChart':
                                  return (
                                    <ToolCallStatus
                                      addToolResult={addToolResult}
                                      toolCallId={toolCallId}
                                      className="-mb-3"
                                      icon={
                                        args.chartType === 'line'
                                          ? ChartLine
                                          : args.chartType === 'bar'
                                          ? BarChart
                                          : ChartPie
                                      }
                                      state={state}
                                      successMessage={
                                        <>
                                          Added chart for
                                          <code className="font-mono px-1 border rounded-sm">
                                            {args.sourceVarName}
                                          </code>
                                        </>
                                      }
                                      loadingMessage="Adding chart..."
                                    />
                                  );
                                case 'reportInsights': {
                                  const { insights } = toolInvocation.args as {
                                    insights: {
                                      description: string;
                                      title: string;
                                    }[];
                                  };

                                  return (
                                    <ToolCallStatus
                                      addToolResult={addToolResult}
                                      toolCallId={toolCallId}
                                      className="-mb-3"
                                      icon={Lightbulb}
                                      state={state}
                                      successMessage={
                                        <ul className="list-disc pl-2">
                                          {insights.map((insight, i) => (
                                            <li
                                              key={i}
                                              title={insight.description}
                                            >
                                              {insight.title}
                                            </li>
                                          ))}
                                        </ul>
                                      }
                                      loadingMessage={
                                        <span className="flex items-center gap-1">
                                          <Lightbulb className="size-4" />
                                          <span>Reporting insights...</span>
                                        </span>
                                      }
                                    />
                                  );
                                }
                                case 'thinkAnalytically':
                                  return (
                                    <ToolCallStatus
                                      addToolResult={addToolResult}
                                      toolCallId={toolCallId}
                                      className="-mb-3"
                                      state={state}
                                      icon={Brain}
                                      successMessage={
                                        <span
                                          className="line-clamp-2"
                                          title={args.thought}
                                        >
                                          {args.thought}
                                        </span>
                                      }
                                      loadingMessage={
                                        <span>Thinking analytically...</span>
                                      }
                                    />
                                  );
                                case 'planNotebookSteps':
                                  return args.steps.map(
                                    (x: {
                                      title: string;
                                      description: string;
                                      assignTo: string;
                                    }) => (
                                      <ToolCallStatus
                                        addToolResult={addToolResult}
                                        toolCallId={toolCallId}
                                        className="-my-3"
                                        state={state}
                                        successMessage={
                                          <div className="flex flex-col gap-0">
                                            <strong className="text-sm font-bold">
                                              {x.title}
                                            </strong>
                                            <p>{x.description}</p>
                                          </div>
                                        }
                                        loadingMessage="Creating a plan..."
                                      />
                                    )
                                  );
                                default:
                                  return (
                                    <ToolCallStatus
                                      addToolResult={addToolResult}
                                      toolCallId={toolCallId}
                                      className="-mb-3"
                                      state={state}
                                      successMessage={
                                        <>
                                          <p>Called</p>
                                          <code className="font-mono px-1 border rounded-sm">
                                            {toolName}
                                          </code>
                                        </>
                                      }
                                      loadingMessage={`Calling ${toolName}...`}
                                    />
                                  );
                              }
                            }
                        }

                        return null;
                      })}

                    {/* {message.annotations && (
                      <pre className="text-xs bg-gray-50 p-2 rounded-md whitespace-pre-wrap">
                        {JSON.stringify(message.annotations, null, 2)}
                      </pre>
                    )} */}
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
              className="pl-[25%] py-4"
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
