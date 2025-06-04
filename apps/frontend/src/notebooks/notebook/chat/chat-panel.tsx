import {
  ChatInput,
  ChatInputSubmit,
  ChatInputTextArea,
} from 'libs/ui/src/ui/chat-input';
import { ChatMessage, ChatMessageContent } from 'libs/ui/src/ui/chat-message';
import { ChatMessageArea } from 'libs/ui/src/ui/chat-message-area';
import {
  useEffect,
  useCallback,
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
// import { ChatAIContext } from './chat-ai-context';
import { Button } from 'libs/ui/src/ui/button';
import { Card } from 'libs/ui/src/ui/card';
import {
  Brain,
  ChartLine,
  ChartPie,
  BarChart,
  Database,
  Lightbulb,
  Table,
  Text,
  Atom,
} from 'lucide-react';
import { cn, Loading, VoidBlock, useMarkdownForm } from '@decipad/ui';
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
import {
  useGetNotebookMetaQuery,
  useGetWorkspaceQueriesQuery,
} from '@decipad/graphql-client';
import { KPI } from './KPI';
import { MultipleQuestionsUI } from './multiple-questions';
import { AnimatePresence, motion } from 'framer-motion';
import { useNotebookTitleChange } from '../Editor.helpers';
import { useSession } from 'next-auth/react';
import { CustomUser } from 'libs/graphql-client/src/hooks/useAuthenticationState';
import { useGetScrollToBottomFunction } from 'libs/ui/hooks/use-scroll-to-bottom';
import ChatAIButton from './chat-ai-butoon';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'libs/ui/src/ui/dropdown-menu';
import ChatAIDatePicker from './chat-ai-datePicker';

export function ChatPanel({
  className: _className,
  ...props
}: ComponentPropsWithoutRef<'div'>) {
  const [isFinished, setIsFinished] = useState(false);
  const [apiRouteURL, setApiRouteURL] = useState('');
  const [bearerToken, setBearerToken] = useState('');
  const [workspaceQueries, setWorkspaceQueries] = useState<any[]>([]);
  const { values: messageValues, reset: resetMessageValues } =
    useMarkdownForm();

  const [stringifyContext, aiContext, deleteContextItem, setContextItem] =
    useNotebookWithIdState(
      (s) =>
        [
          s.stringifyContext,
          s.aiContext,
          s.deleteContextItem,
          s.setContextItem,
        ] as const
    );

  // get notebook id
  const { notebookId } = useNotebookRoute();
  const [{ data: notebookMetaData }] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });

  // get workspace id
  const workspaceId = notebookMetaData?.getPadById?.workspace?.id;

  useEffect(() => {
    if (notebookMetaData?.getPadById?.workspace?.queries) {
      setWorkspaceQueries(notebookMetaData?.getPadById?.workspace?.queries);
    }
  }, [notebookMetaData]);

  const [{ data: workspaceQueriesData }] = useGetWorkspaceQueriesQuery({
    variables: { workspaceId: workspaceId! },
  });

  // get user id
  const { data: session } = useSession();
  const userSession = session as CustomUser | undefined;
  const userId = userSession?.user?.id || 'me';

  // scroll to bottom
  const scrollToBottom = useGetScrollToBottomFunction();

  const handleToolCall = useToolCalls();

  const onNotebookTitleChange = useNotebookTitleChange(notebookId);

  useEffect(() => {
    (async () => {
      const res = await fetch('/api/auth/token?for=ai');
      const token = await res.text();
      setBearerToken(token);
      const { chatStreamingURL } = await (await fetch('/api/ai/chat')).json();
      setApiRouteURL(chatStreamingURL);
    })();
  }, []);

  const localStorageKey = `notebook-${notebookId}-user-${userId}-messages`;

  const fallbackMessages = [
    { id: '2', content: 'Hi, how can I help you?', role: 'assistant' },
  ];

  const getInitialMessages = () => {
    try {
      const storedMessages = global.localStorage.getItem(localStorageKey);
      if (!storedMessages) {
        return fallbackMessages;
      }
      const parsedMessages = JSON.parse(storedMessages);
      return Array.isArray(parsedMessages) && parsedMessages.length > 0
        ? parsedMessages
        : fallbackMessages;
    } catch (error) {
      console.error('Failed to parse stored messages:', error);
      return fallbackMessages;
    }
  };

  const [isChatInitialized, setIsInitialized] = useState(false);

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
    api: `${apiRouteURL}?provider=openai&model=gpt-4.1-mini`,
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
    body: { notebookId, workspaceId },
    initialMessages: getInitialMessages(),
    maxSteps: 50,
    onFinish: (message) => {
      console.info('💬 ~ onFinish ~ messages:', messages);
      console.info('💬 ~ onFinish ~ last message:', message);
      setIsFinished(true);
    },
    // TODO: fix this type
    onToolCall: handleToolCall as (args: any) => Promise<unknown | undefined>,
  });

  const toolResultsRef = useRef<Record<string, any>>({});

  const setToolResults = (toolCallId: string, result: Record<string, any>) => {
    toolResultsRef.current[toolCallId] = result;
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

  // const [deepAnalysis, setDeepAnalysis] = useState(false);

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

    const data = {
      context: stringifyContext(),
      mode: aiContext.get('notebook-context') ? 'notebook' : 'data-mode',
      workspaceId: workspaceId || '',
      messageFormValues: {
        answers: messageValues,
        unsubmittedResults: toolResultsRef.current,
      },
      // ...(deepAnalysis ? { deepAnalysis: true } : {}),
    };

    append(
      {
        content: input,
        role: 'user',
      },
      {
        data,
      }
    );

    // Reset form state after submitting
    resetMessageValues();
    setInput('');
    // setDeepAnalysis(false);
  };

  const handleClearChat = () => {
    setMessages([]);
  };

  const isLoading = pendingToolCallConfirmation || status !== 'ready';

  const [, forceUpdate] = useState({});
  const [isDeepResearch, setIsDeepResearch] = useState(false);
  const forceUpdateState = useCallback(() => forceUpdate({}), []);
  const inputRef = useRef<HTMLInputElement>(null);

  const getWorkspaceQueries = async () => {
    // const data = await tables();
    // const { Items: workspaceQueries } = await data.queries.query({
    //   IndexName: 'byWorkspace',
    //   KeyConditionExpression: 'workspace_id = :workspace_id',
    //   ExpressionAttributeValues: {
    //     ':workspace_id': workspaceId!,
    //   },
    // });
    console.info('💬 ~ getWorkspaceQueries ~ workspaceQueries:');
  };

  const handleUseQuery = (query: any) => {
    console.info('💬 ~ handleUseQuery ~ query:', query);
    // add text to the ai prompt interface
    setInput(
      `Use the following query to answer the question: ${query.name}. Before you do anything run it.`
    );
  };

  useEffect(() => {
    if (workspaceId) {
      getWorkspaceQueries();
    }
  }, [workspaceId]);

  useEffect(() => {
    if (messages.length === 2) {
      const title =
        messages[1].content.length > 90
          ? `${messages[1].content.slice(0, 90)}...`
          : messages[1].content;

      onNotebookTitleChange(title);
    }
  }, [messages, onNotebookTitleChange]);

  useEffect(() => {
    // use isFinished to prevent saving the same messages multiple times on type
    if (isFinished) {
      global.localStorage.setItem(localStorageKey, JSON.stringify(messages));
      console.info('💬 ~ useEffect ~ save chat history to local storage:');
      setIsFinished(false);
    }
  }, [localStorageKey, messages, isFinished]);

  useEffect(() => {
    if (messages.length > 0 && !isChatInitialized) {
      setIsInitialized(true);
      scrollToBottom?.();
      console.info('💬 Chat initialized');
    }
  }, [messages, isChatInitialized, scrollToBottom]);

  useEffect(() => {
    if (isDeepResearch) {
      setContextItem('notebook-context', 'deep-research');
    } else {
      deleteContextItem('notebook-context');
    }
  }, [isDeepResearch, setContextItem, deleteContextItem]);

  return (
    <div
      className={cn([
        'flex-1 flex flex-col',
        'max-h-[100vh] w-full mx-auto -mt-12 pt-12', // Fix for scrollbar and compensate for the header
      ])}
      {...props}
    >
      <ChatMessageArea
        scrollButtonAlignment="center"
        className="w-full px-4 py-8 space-y-4 max-w-2xl mx-auto"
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
                <div className="flex flex-col gap-4 pl-1 w-full pr-[10%]">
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
                    isChatInitialized={isChatInitialized}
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
        <AnimatePresence>
          {/* Show loading animation when the message is submitted and the last message is not an assistant message */}
          {status === 'submitted' && isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex justify-start items-center p-3"
              layout
            >
              <span className="text-sm">Working </span>
              <Loading className="size-4 ml-2" />
            </motion.div>
          )}
        </AnimatePresence>
      </ChatMessageArea>

      <VoidBlock dontPreventDefault>
        <div className="flex flex-col gap-2 px-2 py-2 max-w-2xl mx-auto w-full">
          <ChatInput
            ref={inputRef}
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
            }}
            onSubmit={handleSubmitMessage}
            loading={isLoading}
            onStop={stop}
          >
            <ChatInputTextArea placeholder="Let's analyze your business..." />

            <div className="flex items-center justify-between w-full flex-wrap gap-2">
              <div className="flex items-center gap-1">
                <ChatAIDatePicker />

                <DropdownMenu>
                  <DropdownMenuTrigger>
                    <ChatAIButton
                      title="Metrics"
                      icon={<ChartLine className="size-4" />}
                    />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuLabel>Workspace queries</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {workspaceQueries.map((query) => (
                      <DropdownMenuItem
                        key={query.id}
                        onClick={() => handleUseQuery(query)}
                      >
                        <ChartLine className="size-4" />
                        {query.name}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                <ChatAIButton
                  onClick={() => setIsDeepResearch((v) => !v)}
                  title="Deep Research"
                  icon={<Atom className="size-4" />}
                  selected={isDeepResearch}
                />
              </div>
              <div className="flex items-center gap-2">
                <ChatAIButton onClick={handleClearChat} title="Clear" />
                <ChatInputSubmit />
              </div>

              {/* <span className="flex items-center gap-0">
                <Button
                  type="button"
                  variant={deepAnalysis ? 'default' : 'ghost'}
                  size="xs"
                  aria-pressed={deepAnalysis}
                  title="Toggle Deep Analysis"
                  onClick={() => setDeepAnalysis((v) => !v)}
                  className={cn(deepAnalysis && 'bg-primary/40')}
                >
                  <Atom className="size-4" />
                  {deepAnalysis ? 'Deep Analysis' : ''}
                </Button>

              </span> */}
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
  isChatInitialized: boolean;
}

function AllToolCalls({
  message,
  parts: allTools,
  toolsRequiringConfirmationKeys,
  addToolResult,
  onResultChange,
  isChatInitialized,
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
                case 'saveKPIQuery':
                default:
                  const question =
                    toolName === 'saveKPIQuery'
                      ? 'Would you like to save this query for later?'
                      : 'Do you confirm this action?';
                  confirmationMessage = (
                    <div className="flex flex-col gap-2 p-2 mb-2 rounded-md bg-gray-50">
                      <div>
                        <div className="flex items-center gap-2 text-sm flex-wrap font-bold">
                          {/* <Check className="size-4" /> */}
                          {question}
                        </div>
                      </div>
                      <div className="flex flex-col gap-2 text-xs">
                        {args.name}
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
                  chatIsInitialized={isChatInitialized}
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
  chatIsInitialized: boolean;
}
// eslint-disable-next-line complexity
function AutoToolCalls({
  addToolResult,
  onResultChange,
  toolInvocation,
  originalToolCallId: _, // TODO Make sure visually it is represented as a sub-agent toll call
  chatIsInitialized,
}: AutoToolCallsProps) {
  const { toolCallId, toolName, state, args } = toolInvocation;

  switch (toolName) {
    case 'runQuery':
      if (
        state !== 'result' ||
        ('result' in toolInvocation &&
          typeof toolInvocation.result === 'string')
      ) {
        return (
          <ToolCallStatus
            addToolResult={addToolResult}
            toolCallId={toolCallId}
            className="-mb-3"
            state={state}
            icon={Database}
            loadingMessage="Running query..."
            successMessage={<p>Query run successfully</p>}
            autoHide={false}
            initialHide={!chatIsInitialized}
          />
        );
      }

      if (
        'result' in toolInvocation &&
        typeof toolInvocation.result === 'string'
      ) {
        return <p>{toolInvocation.result}</p>;
      }

      if (
        'result' in toolInvocation &&
        typeof toolInvocation.result === 'object'
      ) {
        const { result } = toolInvocation.result;

        return <KPI result={result} />;
      }
      break;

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
          initialHide={!chatIsInitialized}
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
          initialHide={!chatIsInitialized}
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
          initialHide={!chatIsInitialized}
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
          initialHide={!chatIsInitialized}
        />
      );
    case 'think':
      return (
        <ToolCallStatus
          addToolResult={addToolResult}
          toolCallId={toolCallId}
          className="-mb-3 overflow-hidden"
          icon={Brain}
          state={state}
          successMessage={
            <div
              className="whitespace-nowrap overflow-hidden text-ellipsis max-w-full"
              title={args?.thought}
            >
              {args?.thought}
            </div>
          }
          loadingMessage="Thinking..."
          initialHide={!chatIsInitialized}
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
          initialHide={!chatIsInitialized}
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
          autoHide={false}
          initialHide={!chatIsInitialized}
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
          initialHide={!chatIsInitialized}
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
          autoHide={false}
          initialHide={!chatIsInitialized}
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
            autoHide={false}
            initialHide={!chatIsInitialized}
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
          initialHide={!chatIsInitialized}
        />
      );
  }
}
