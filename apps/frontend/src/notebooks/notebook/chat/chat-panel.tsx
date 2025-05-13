import {
  ChatInput,
  ChatInputSubmit,
  ChatInputTextArea,
} from 'libs/ui/src/ui/chat-input';
import { ChatMessage, ChatMessageContent } from 'libs/ui/src/ui/chat-message';
import { ChatMessageArea } from 'libs/ui/src/ui/chat-message-area';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
} from 'react';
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
  Atom,
} from 'lucide-react';
import { Loading, VoidBlock, cn, useMarkdownForm } from '@decipad/ui';
import { ToolCallConfirmation } from './chat-ai-tools';
import { ToolCallStatus } from './tool-call-status';
import { Number as NumberIcon } from 'libs/ui/src/icons';
import {
  TextUIPart,
  ReasoningUIPart,
  SourceUIPart,
  FileUIPart,
  ToolInvocationUIPart,
  ToolInvocation,
  updateToolCallResult,
} from '@ai-sdk/ui-utils';
import { MultipleQuestionsUI } from './multiple-questions';

export function ChatPanel({
  className: _className,
  ...props
}: ComponentPropsWithoutRef<'div'>) {
  const [apiRouteURL, setApiRouteURL] = useState('');
  const [bearerToken, setBearerToken] = useState('');
  const { values: messageValues, reset: resetMessageValues } =
    useMarkdownForm();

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
    api: `${apiRouteURL}?provider=openai&model=gpt-4o-mini`,
    sendExtraMessageFields: true,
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
      {
        id: '2',
        content: 'Hi, how can I help you?',
        role: 'assistant',
        parts: [
          {
            type: 'text',
            text: 'Hi, how can I help you?',
          },
        ],
      },
      {
        content:
          'ask me questions:  \n- multiple choices\n- single option\n- boolean options\n- single choice form multiple options',
        role: 'user',
        annotations: [
          {
            messageFormValues: {},
          },
        ],
        id: 't5AEPoTBDewK6CA4',
        parts: [
          {
            type: 'text',
            text: 'ask me questions:  \n- multiple choices\n- single option\n- boolean options\n- single choice form multiple options',
          },
        ],
      },
      {
        id: 'msg-SIWKpbdDlQbNFRrtMUF2StCz',
        role: 'assistant',
        content: '',
        parts: [
          {
            type: 'tool-invocation',
            toolInvocation: {
              state: 'call',
              step: 0,
              toolCallId: 'call_0PQsJbtEX5RIhnrGVdPJg6Gb',
              toolName: 'askQuestions',
              args: {
                questions: [
                  {
                    id: 'q1',
                    question:
                      '**What type of analysis would you like to perform?**',
                    options: [
                      'Data Trends',
                      'Comparative Analysis',
                      'Statistical Analysis',
                      'Other',
                    ],
                    allowMultiple: false,
                  },
                ],
              },
            },
          },
          {
            type: 'tool-invocation',
            toolInvocation: {
              state: 'call',
              step: 0,
              toolCallId: 'call_gs8xy1vzyx9G7vjPAIectCQ1',
              toolName: 'askQuestions',
              args: {
                questions: [
                  {
                    id: 'q2',
                    question: '**Do you want to visualize the data?**',
                    options: ['Yes', 'No'],
                    allowMultiple: false,
                  },
                ],
              },
            },
          },
        ],
      },
    ],
    maxSteps: 50,
    onFinish: (message) => {
      console.info('💬 ~ onFinish ~ messages:', messages);
      console.info('💬 ~ onFinish ~ last message:', message);
    },
    // TODO: fix this type
    onToolCall: handleToolCall as (args: any) => Promise<unknown | undefined>,
  });

  const setToolResults = (toolCallId: string, result: Record<string, any>) => {
    // updateToolCallResult({
    //   messages,
    //   toolCallId,
    //   toolResult: result,
    // });
    // setMessages([...messages]);
    console.info('💬 ~ setToolResults ~ result:', {
      messages,
      toolCallId,
      toolResult: result,
    });
  };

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

    // Get all pending tool calls from messages
    const pendingToolCalls = messages.flatMap(
      (message) =>
        message.parts
          ?.filter(
            (part): part is ToolInvocationUIPart =>
              part.type === 'tool-invocation' &&
              part.toolInvocation.state === 'call'
          )
          .map((part) => part.toolInvocation.toolCallId) || []
    );

    // Handle all pending tool calls except the last one
    pendingToolCalls.forEach((toolCallId) => {
      updateToolCallResult({
        messages,
        toolCallId,
        toolResult: "User didn't reply",
      });
    });

    append(
      {
        content: input,
        role: 'user',
        annotations: [{ messageFormValues: messageValues }],
      },
      {
        data: {
          context: stringifyContext(),
          mode: aiContext.get('notebook-context') ? 'notebook' : 'data-mode',
          messageFormValues: messageValues,
        },
      }
    );

    // Reset form state after submitting
    resetMessageValues();
    setInput('');
  };

  const handleClearChat = () => {
    setMessages([]);
  };

  const isLoading = pendingToolCallConfirmation || status !== 'ready';

  console.info('💬 ~ messages:', messages[messages.length - 1]);

  const [, forceUpdate] = useState({});

  const forceUpdateState = useCallback(() => {
    forceUpdate({});
  }, []);

  return (
    <div
      className={cn([
        'flex-1 flex flex-col',
        'max-h-[100vh] max-w-2xl w-full mx-auto -mt-12 pt-12', // Fix for scrollbar and compensate for the header
      ])}
      {...props}
    >
      <ChatMessageArea
        scrollButtonAlignment="center"
        className="w-full px-4 py-8 space-y-4"
      >
        {messages.map((message) => {
          if (message.role !== 'user') {
            const toolsByOtherAgents = message?.annotations?.filter(
              (y) => !!y && typeof y === 'object' && 'toolInvocation' in y
            ) as unknown as ToolInvocationUIPart[];

            const parts = [
              ...(toolsByOtherAgents?.length ? toolsByOtherAgents : []),
              ...(message?.parts?.length ? message.parts : []),
            ];

            return (
              <ChatMessage key={message.id} id={message.id}>
                <div className="flex flex-col gap-4 pl-1 pr-[10%]">
                  <AllToolCalls
                    message={message}
                    parts={parts}
                    toolsRequiringConfirmationKeys={
                      toolsRequiringConfirmationKeys
                    }
                    addToolResult={(x) => {
                      addToolResult(x);
                      // force update to render the new tool call result, otherwise it will only update when all forms/tool calls are submitted
                      forceUpdateState();
                    }}
                    onResultChange={setToolResults}
                  />
                </div>
              </ChatMessage>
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
        {status === 'submitted' && isLoading && (
          <div className="flex justify-start items-center p-3">
            <Loading className="size-4" />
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
type Part =
  | TextUIPart
  | ReasoningUIPart
  | ToolInvocationUIPart
  | SourceUIPart
  | FileUIPart;

interface AllToolCallsProps {
  message: Message;
  parts: Part[];
  toolsRequiringConfirmationKeys: string[];
  addToolResult: (params: { toolCallId: string; result: any }) => void;
  onResultChange: (toolCallId: string, result: any) => void;
}

function AllToolCalls({
  message,
  parts: allTools,
  toolsRequiringConfirmationKeys,
  addToolResult,
  onResultChange,
}: AllToolCallsProps) {
  if (!message?.parts?.length) return null;

  return (
    <>
      {allTools.filter(Boolean).map((part, index) => {
        if (!part) return null;
        if (!('type' in part)) return null;

        switch (part.type) {
          case 'text':
            return (
              !!part.text && (
                <ChatMessageContent
                  key={`${message.id}-${part.text}-${index}`}
                  className="pl-1 pt-2"
                  content={part.text}
                />
              )
            );

          case 'tool-invocation':
            const { toolInvocation } = part;
            if (!toolInvocation) return null;

            const { toolCallId, toolName, state, args } = toolInvocation;

            // render confirmation tool (client-side tool with user interaction)
            if (
              toolsRequiringConfirmationKeys.includes(toolName) &&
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
                        {Object.entries(args).map(([key, value]) => (
                          <div key={key}>
                            <strong>{key}</strong>: {/* TODO: fix this type */}
                            {value as any}{' '}
                          </div>
                        ))}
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
              return (
                <AutoToolCalls
                  addToolResult={addToolResult}
                  originalToolCallId={
                    'originalToolCallId' in part
                      ? (part.originalToolCallId as string)
                      : undefined
                  }
                  onResultChange={onResultChange}
                  toolInvocation={toolInvocation}
                />
              );
            }
        }

        return null;
      })}
    </>
  );
}

interface AutoToolCallsProps {
  addToolResult: (params: { toolCallId: string; result: any }) => void;
  originalToolCallId?: string;
  toolInvocation: ToolInvocation;
  onResultChange: (toolCallId: string, result: any) => void;
}

function AutoToolCalls({
  addToolResult,
  onResultChange,
  toolInvocation,
  originalToolCallId: _, // TODO Make sure visually it is represented as a sub-agent toll call
}: AutoToolCallsProps) {
  const { toolCallId, toolName, state, args } = toolInvocation;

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
            args?.varName ? (
              <>
                Got the data for
                <code className="font-mono px-1 border rounded-sm">
                  {/* Remove the dataset name from the table name */}
                  {args?.varName.split('.').slice(-1)[0]}
                </code>
              </>
            ) : args?.name ? (
              <>
                Got the data for
                {args?.name}
              </>
            ) : (
              'Got the data'
            )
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
              {args?.tableNames?.map((x: string) => (
                <code className="font-mono px-1 border rounded-sm" key={x}>
                  {/* Remove the dataset name from the table name */}
                  {x.split('.').slice(-1)[0]}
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
          successMessage={`Added metric for ${args?.caption}`}
          loadingMessage="Adding metric..."
        />
      );
    case 'appendDataNarrative':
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
              title={args?.thought}
            >
              {args?.thought}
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
            args?.chartType === 'line'
              ? ChartLine
              : args?.chartType === 'bar'
              ? BarChart
              : ChartPie
          }
          state={state}
          successMessage={
            <>
              Added chart for
              <code className="font-mono px-1 border rounded-sm">
                {args?.sourceVarName}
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
                <li className="mb-2" key={i} title={insight.description}>
                  <b>{insight.title}</b>
                  <p>{insight.description}</p>
                </li>
              ))}
            </ul>
          }
          loadingMessage={
            <span className="flex items-center gap-1">
              <Lightbulb className="size-4" />
              <span>Reporting insights</span>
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
            <span className="line-clamp-2" title={args?.thought}>
              {args?.thought}
            </span>
          }
          loadingMessage={<span>Thinking analytically</span>}
        />
      );
    case 'handoverAnalysis':
      return (
        <ToolCallStatus
          addToolResult={addToolResult}
          toolCallId={toolCallId}
          className="-mb-3"
          state={state}
          icon={Atom}
          successMessage={
            <span className="line-clamp-2" title={args?.thought}>
              Deep Analysis completed
            </span>
          }
          loadingMessage={<span>Deep Analysis</span>}
        />
      );
    case 'planNotebookSteps':
      return args?.steps?.map(
        (x: { title: string; description: string; assignTo: string }) => (
          <ToolCallStatus
            addToolResult={addToolResult}
            toolCallId={toolCallId}
            className="-my-3"
            state={state}
            successMessage={
              <div className="flex flex-col gap-0">
                <strong className="text-sm font-bold">{x.title}</strong>
                <p>{x.description}</p>
              </div>
            }
            loadingMessage="Creating a plan..."
          />
        )
      );

    case 'askQuestions':
      if (state === 'call') {
        return (
          <MultipleQuestionsUI
            questions={(args as any).questions}
            toolCallId={toolCallId}
            onFormChange={onResultChange}
            onSubmit={addToolResult}
          />
        );
      }
      // For result state, display the answered questions
      const resultData =
        state === 'result' && 'result' in toolInvocation
          ? toolInvocation.result
          : [];

      return (
        <MultipleQuestionsUI
          questions={(args as any).questions}
          toolCallId={toolCallId}
          onFormChange={onResultChange}
          onSubmit={addToolResult}
          readOnly={true}
          result={resultData}
        />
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
