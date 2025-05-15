import {
  ChatInput,
  ChatInputSubmit,
  ChatInputTextArea,
} from 'libs/ui/src/ui/chat-input';
import { ChatMessage, ChatMessageContent } from 'libs/ui/src/ui/chat-message';
import { ChatMessageArea } from 'libs/ui/src/ui/chat-message-area';
import {
  useEffect,
  useMemo,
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
import { CodeResult, Loading, VoidBlock, cn } from '@decipad/ui';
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
} from '@ai-sdk/ui-utils';
import { useGetNotebookMetaQuery } from '@decipad/graphql-client';
import { Result } from '@decipad/language-interfaces';
import { ConnectionTable } from '@decipad/editor-integrations';
import { all, from, slice } from '@decipad/generator-utils';
import { useResolved } from '@decipad/react-utils';
import { importFromUnknownJson } from '@decipad/import';
import { useComputer } from '@decipad/editor-hooks';

export function ChatPanel({
  className: _className,
  ...props
}: ComponentPropsWithoutRef<'div'>) {
  const [apiRouteURL, setApiRouteURL] = useState('');
  const [bearerToken, setBearerToken] = useState('');

  const [stringifyContext, aiContext] = useNotebookWithIdState(
    (s) => [s.stringifyContext, s.aiContext] as const,
  );

  const { notebookId } = useNotebookRoute();
  const [{ data: notebookMetaData }] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });

  const workspaceId = notebookMetaData?.getPadById?.workspace?.id;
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
    api: `${apiRouteURL}?provider=openai&model=gpt-4.1-mini`,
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
    toolsRequiringConfirmation,
  );

  // To disable input while confirmation is pending
  const pendingToolCallConfirmation = messages.some((m: Message) =>
    m.parts?.some(
      (part) =>
        part.type === 'tool-invocation' &&
        part.toolInvocation.state === 'call' &&
        toolsRequiringConfirmationKeys.includes(part.toolInvocation.toolName),
    ),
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
          workspaceId: workspaceId || '',
        },
      },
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
              (y) => !!y && typeof y === 'object' && 'toolInvocation' in y,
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
                    addToolResult={addToolResult}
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
}

function AllToolCalls({
  message,
  parts: allTools,
  toolsRequiringConfirmationKeys,
  addToolResult,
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
}

const TableResult = ({ result }: { result: string }) => {
  const computer = useComputer();

  const importedTable = useResolved(
    useMemo(
      () =>
        importFromUnknownJson(computer, { Col1: ['2024-02'], Col2: [5] }, {}),
      [computer, result],
    ),
  );

  const [dateColumnIndexes, numberColumnIndexes] = useMemo(() => {
    if (importedTable == null) {
      return [[], []];
    }

    const table = importedTable as Result.Result<'table'>;

    return [
      table.type.columnTypes
        .map((t, i) => [t, i] as const)
        .filter(([t]) => t.kind === 'date')
        .map(([, i]) => i),
      table.type.columnTypes
        .map((t, i) => [t, i] as const)
        .filter(([t]) => t.kind === 'number')
        .map(([, i]) => i),
    ];
  }, [importedTable]);

  const isValidKpi =
    importedTable != null &&
    dateColumnIndexes.length > 0 &&
    numberColumnIndexes.length > 0;

  const dateAndNumber = useResolved(
    useMemo(async () => {
      if (!isValidKpi) {
        return undefined;
      }

      debugger;

      const table = importedTable as Result.Result<'table'>;

      const dateColumn = table.value[dateColumnIndexes[0]];
      const numberColumn = table.value[numberColumnIndexes[0]];

      const date = await all(dateColumn(0, 1));
      const number = await all(numberColumn(0, 1));

      return [
        { type: table.type.columnTypes[dateColumnIndexes[0]], value: date[0] },
        {
          type: table.type.columnTypes[numberColumnIndexes[0]],
          value: number[0],
        },
      ] as const;
    }, [dateColumnIndexes, numberColumnIndexes]),
  );

  if (importedTable == null || dateAndNumber == null) {
    return null;
  }

  const [date, number] = dateAndNumber;

  console.log(date, number);

  return (
    <>
      <ConnectionTable
        type="static"
        tableResult={importedTable}
        hiddenColumns={[]}
      />
      {isValidKpi && (
        <div>
          This table contains a valid KPI Date: <CodeResult {...date} />
          KPI: <CodeResult {...number} />
        </div>
      )}
    </>
  );
};

function AutoToolCalls({
  addToolResult,
  toolInvocation,
  originalToolCallId: _, // TODO Make sure visually it is represented as a sub-agent toll call
}: AutoToolCallsProps) {
  const { toolCallId, toolName, state, args } = toolInvocation;

  switch (toolName) {
    case 'runQuery':
      // @ts-ignore
      if (!toolInvocation.result) {
        return (
          <div className="w-full h-[470px] rounded-md bg-slate-100 animate-pulse" />
        );
      }

      if (typeof toolInvocation.result === 'string') {
        return <p>{toolInvocation.result}</p>;
      }

      // @ts-expect-error result is being checked above
      const { result } = toolInvocation.result;

      const _table: Result.Result<'table'> = {
        type: {
          columnNames: Object.keys(result),
          columnTypes: Object.keys(result).map(() => ({
            kind: 'string',
          })),
          indexName: null,
          delegatesIndexTo: null,
          kind: 'table',
        },
        value: Object.values(result).map(
          (row) => (start, end) => slice(from(row as Array<any>), start, end),
        ),
      };

      return (
        <div className="w-full overflow-x-scroll rounded-md">
          <TableResult result={result} />
        </div>
      );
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
        ),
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
