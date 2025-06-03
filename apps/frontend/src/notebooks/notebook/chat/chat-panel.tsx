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
  useMemo,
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
  StepStartUIPart,
} from '@ai-sdk/ui-utils';
import { useGetNotebookMetaQuery } from '@decipad/graphql-client';
import { KPI } from './KPI';
import { MultipleQuestionsUI } from './multiple-questions';
import { GlobalFilters } from '@decipad/editor';
import { AnimatePresence, motion } from 'framer-motion';
import { useNotebookTitleChange } from '../Editor.helpers';
import { useSession } from 'next-auth/react';
import { CustomUser } from 'libs/graphql-client/src/hooks/useAuthenticationState';
import { useGetScrollToBottomFunction } from 'libs/ui/hooks/use-scroll-to-bottom';
import { ChatProvider } from './useChatContext';
import { ShowKPITool } from './widgets/show-kpi-tool';

export function ChatPanel({
  className: _className,
  ...props
}: ComponentPropsWithoutRef<'div'>) {
  const [isFinished, setIsFinished] = useState(false);
  const [apiRouteURL, setApiRouteURL] = useState('');
  const [bearerToken, setBearerToken] = useState('');
  const { values: messageValues, reset: resetMessageValues } =
    useMarkdownForm();

  const [stringifyContext, aiContext] = useNotebookWithIdState(
    (s) => [s.stringifyContext, s.aiContext] as const
  );

  // get notebook id
  const { notebookId } = useNotebookRoute();
  const [{ data: notebookMetaData }] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });

  // get workspace id
  const workspaceId = notebookMetaData?.getPadById?.workspace?.id;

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
    {
      content:
        'create a utilization rate kpi for all employees based on timetracking_time_entries not timetracking_harvest_time_entries.  ',
      role: 'user',
      id: 'hfkIR5wZOkNSiYP2',
      createdAt: '2025-06-03T09:18:23.544Z',
      parts: [
        {
          type: 'text',
          text: 'create a utilization rate kpi for all employees based on timetracking_time_entries not timetracking_harvest_time_entries.  ',
        },
      ],
    },
    {
      id: 'msg-igGYniD43gY3KPBJULhL8L3Z',
      createdAt: '2025-06-03T09:18:25.710Z',
      role: 'assistant',
      content:
        'I created a utilization rate KPI for all employees based on the timetracking_time_entries table. \n\n- It calculates the monthly utilization rate as the **sum of billable hours divided by total hours**.\n- The target utilization rate is set to **85%**.\n- The date range filters from the UI are applied on the SpentDate field.\n- The granularity is monthly, but you can change it in the UI.\n\nYou can now monitor employee utilization with this KPI! Would you like me to show you the recent data for this KPI or help with anything else?',
      parts: [
        {
          type: 'step-start',
        },
        {
          type: 'tool-invocation',
          toolInvocation: {
            state: 'result',
            step: 0,
            toolCallId: 'call_Sd93uPVxvjJwBO6DJYgjjCtU',
            toolName: 'getTables',
            args: {},
            result:
              "ContractUtilizationRateMetric, query: , base AS ( SELECT e.spent_date AS date, SUM( CASE WHEN e.billable THEN CAST(e.hours AS FLOAT64) ELSE 0 END ) AS total_billable_hours, SUM(CAST(e.hours AS FLOAT64)) AS total_reported_hours FROM `timetracking_harvest_time_entries` e JOIN `workspaces_JX5RbhMht5KBHQTIJn148.timetracking_harvest_users` u ON CAST(JSON_EXTRACT_SCALAR(e.user, '$.id') AS INT64) = u.id WHERE u.is_contractor = TRUE AND e.spent_date BETWEEN DATE( PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterBeginStartDate}}') ) AND DATE( PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterEndDate}}') ) GROUP BY e.spent_date ) SELECT date, CASE WHEN total_reported_hours = 0 THEN 0 ELSE total_billable_hours / total_reported_hours END AS utilization_percentage FROM base ORDER BY date\nGlobalUtilizationMetric, query: , base AS ( SELECT e.spent_date AS date, SUM(CASE WHEN e.billable THEN CAST(e.hours AS FLOAT64) ELSE 0 END) AS total_billable_hours, SUM(CAST(e.hours AS FLOAT64)) AS total_reported_hours FROM `timetracking_harvest_time_entries` e JOIN `workspaces_JX5RbhMht5KBHQTIJn148.timetracking_harvest_users` u ON CAST(JSON_EXTRACT_SCALAR(e.user, '$.id') AS INT64) = u.id WHERE u.is_contractor = TRUE AND e.spent_date BETWEEN DATE(PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterBeginStartDate}}')) AND DATE(PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterEndDate}}')) GROUP BY e.spent_date ) SELECT DATE_TRUNC(date, MONTH) AS date, CASE WHEN SUM(total_reported_hours) = 0 THEN 0 ELSE SUM(total_billable_hours) / SUM(total_reported_hours) END AS value FROM base GROUP BY date ORDER BY date\naccounting_bank_transactions (1 rows)\naccounting_bank_transfers (1 rows)\naccounting_contacts (7239 rows)\naccounting_invoices (1836 rows)\naccounting_payments (1 rows)\naccounting_users (1 rows)\ncrm_campaigns (1 rows)\ncrm_companies (1 rows)\ncrm_contacts (1 rows)\ncrm_deals (1 rows)\ncrm_users (1 rows)\nempty_table (0 rows)\ntimetracking_clients (99 rows)\ntimetracking_estimate_line_items (0 rows)\ntimetracking_estimates (0 rows)\ntimetracking_expense_categories (0 rows)\ntimetracking_expenses (0 rows)\ntimetracking_harvest_billable_rates (0 rows)\ntimetracking_harvest_clients (0 rows)\ntimetracking_harvest_company (1 rows)\ntimetracking_harvest_company_airbyte_tmp (0 rows)\ntimetracking_harvest_contacts (0 rows)\ntimetracking_harvest_cost_rates (0 rows)\ntimetracking_harvest_estimate_item_categories (0 rows)\ntimetracking_harvest_estimate_messages (0 rows)\ntimetracking_harvest_estimates (0 rows)\ntimetracking_harvest_expense_categories (0 rows)\ntimetracking_harvest_expenses (0 rows)\ntimetracking_harvest_expenses_categories (0 rows)\ntimetracking_harvest_expenses_clients (0 rows)\ntimetracking_harvest_expenses_projects (0 rows)\ntimetracking_harvest_expenses_team (0 rows)\ntimetracking_harvest_invoice_item_categories (0 rows)\ntimetracking_harvest_invoice_messages (0 rows)\ntimetracking_harvest_invoice_payments (0 rows)\ntimetracking_harvest_invoices (0 rows)\ntimetracking_harvest_project_assignments (0 rows)\ntimetracking_harvest_project_budget (136 rows)\ntimetracking_harvest_project_budget_airbyte_tmp (0 rows)\ntimetracking_harvest_projects (0 rows)\ntimetracking_harvest_roles (0 rows)\ntimetracking_harvest_task_assignments (0 rows)\ntimetracking_harvest_tasks (0 rows)\ntimetracking_harvest_time_clients (1 rows)\ntimetracking_harvest_time_clients_airbyte_tmp (0 rows)\ntimetracking_harvest_time_entries (0 rows)\ntimetracking_harvest_time_projects (1 rows)\ntimetracking_harvest_time_projects_airbyte_tmp (0 rows)\ntimetracking_harvest_time_tasks (1 rows)\ntimetracking_harvest_time_tasks_airbyte_tmp (0 rows)\ntimetracking_harvest_time_team (3 rows)\ntimetracking_harvest_time_team_airbyte_tmp (0 rows)\ntimetracking_harvest_uninvoiced (42 rows)\ntimetracking_harvest_uninvoiced_airbyte_tmp (0 rows)\ntimetracking_harvest_user_assignments (0 rows)\ntimetracking_harvest_users (0 rows)\ntimetracking_invoice_line_items (0 rows)\ntimetracking_invoices (0 rows)\ntimetracking_projects (260 rows)\ntimetracking_tasks (0 rows)\ntimetracking_time_entries (80000 rows)\ntimetracking_user_project_assignments (0 rows)\ntimetracking_users (678 rows)",
          },
        },
        {
          type: 'tool-invocation',
          toolInvocation: {
            state: 'result',
            step: 0,
            toolCallId: 'call_yevT5bLmy9xO3EJlTCdfZoeF',
            toolName: 'getTableSchema',
            args: {
              tableNames: ['timetracking_time_entries'],
            },
            result:
              '{"column_name":["BillableRate","ClientId","CostRate","Hours","Id","IsBillable","IsBilled","ProjectId","SpentDate","TaskId","UserId"],"data_type":["FLOAT64","STRING","FLOAT64","INT64","INT64","BOOL","BOOL","STRING","DATE","STRING","STRING"]}',
          },
        },
        {
          type: 'step-start',
        },
        {
          type: 'tool-invocation',
          toolInvocation: {
            state: 'result',
            step: 1,
            toolCallId: 'call_2shHrUSjngn89h6EsmmF0Ewp',
            toolName: 'askQuestions',
            args: {
              questions: [
                {
                  id: 'metric_target',
                  question:
                    'What is the **target utilization rate** for this KPI? (e.g., 0.8 for 80%)',
                  options: ['0.7', '0.75', '0.8', '0.85', '0.9'],
                  allowMultiple: false,
                },
                {
                  id: 'granularity',
                  question:
                    'What is the preferred **granularity** for the utilization rate KPI?',
                  options: ['Day', 'Week', 'Month', 'Quarter', 'Year'],
                  allowMultiple: false,
                },
              ],
            },
            result: [
              {
                id: 'metric_target',
                selectedOptions: ['0.85'],
                customAnswer: '',
              },
              {
                id: 'granularity',
                selectedOptions: ['Month'],
                customAnswer: '',
              },
            ],
          },
        },
        {
          type: 'step-start',
        },
        {
          type: 'tool-invocation',
          toolInvocation: {
            state: 'result',
            step: 2,
            toolCallId: 'call_Rd3hGpryEizWAxs90SzRP8cr',
            toolName: 'think',
            args: {
              thought:
                'User wants the utilization rate KPI for all employees using the table timetracking_time_entries.\n\nTarget utilization rate is 0.85 (85%).\nPreferred granularity is Month.\n\nSchema of timetracking_time_entries:\n- Hours (INT64)\n- IsBillable (BOOL)\n- SpentDate (DATE)\n- UserId (STRING)\n\nPlan:\n- Calculate utilization rate as sum of billable hours / sum of total hours.\n- Filter data by date range using SpentDate.\n- Aggregate by the user selected granularity (Month).\n- Create the KPI with appropriate SQL CTEs (kpi_target, base, metric).\n- Use 0.85 as the fixed target.\n\nNext step: write the KPI query.',
            },
            result: 'done',
          },
        },
        {
          type: 'step-start',
        },
        {
          type: 'tool-invocation',
          toolInvocation: {
            state: 'result',
            step: 3,
            toolCallId: 'call_pHodJ3l9ainKoEzDYrrwT7iZ',
            toolName: 'saveKPIQuery',
            args: {
              description:
                'KPI for utilization rate of all employees based on timetracking_time_entries. Calculated as the sum of billable hours divided by the sum of total hours per month. Target utilization rate is set as 85%.',
              granularity: 'Month',
              targetQuery: 'SELECT 0.85 AS target',
              query:
                ", base AS ( SELECT SpentDate AS date, SUM(CAST(CASE WHEN IsBillable THEN Hours ELSE 0 END AS FLOAT64)) AS total_billable_hours, SUM(CAST(Hours AS FLOAT64)) AS total_hours FROM timetracking_time_entries WHERE SpentDate BETWEEN DATE(PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterBeginStartDate}}')) AND DATE(PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterEndDate}}')) GROUP BY SpentDate ) SELECT DATE_TRUNC(date, {{FilterInterval}}) AS date, CASE WHEN SUM(total_hours) = 0 THEN 0 ELSE SUM(total_billable_hours) / SUM(total_hours) END AS value, MAX(target) AS target FROM base CROSS JOIN (SELECT target FROM kpi_target) GROUP BY DATE_TRUNC(date, {{FilterInterval}}) ORDER BY date;",
              name: 'EmployeeUtilizationRate_Metric',
            },
            result: 'done',
          },
        },
        {
          type: 'step-start',
        },
        {
          type: 'text',
          text: 'I created a utilization rate KPI for all employees based on the timetracking_time_entries table. \n\n- It calculates the monthly utilization rate as the **sum of billable hours divided by total hours**.\n- The target utilization rate is set to **85%**.\n- The date range filters from the UI are applied on the SpentDate field.\n- The granularity is monthly, but you can change it in the UI.\n\nYou can now monitor employee utilization with this KPI! Would you like me to show you the recent data for this KPI or help with anything else?',
        },
      ],
      toolInvocations: [
        {
          state: 'result',
          step: 0,
          toolCallId: 'call_Sd93uPVxvjJwBO6DJYgjjCtU',
          toolName: 'getTables',
          args: {},
          result:
            "ContractUtilizationRateMetric, query: , base AS ( SELECT e.spent_date AS date, SUM( CASE WHEN e.billable THEN CAST(e.hours AS FLOAT64) ELSE 0 END ) AS total_billable_hours, SUM(CAST(e.hours AS FLOAT64)) AS total_reported_hours FROM `timetracking_harvest_time_entries` e JOIN `workspaces_JX5RbhMht5KBHQTIJn148.timetracking_harvest_users` u ON CAST(JSON_EXTRACT_SCALAR(e.user, '$.id') AS INT64) = u.id WHERE u.is_contractor = TRUE AND e.spent_date BETWEEN DATE( PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterBeginStartDate}}') ) AND DATE( PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterEndDate}}') ) GROUP BY e.spent_date ) SELECT date, CASE WHEN total_reported_hours = 0 THEN 0 ELSE total_billable_hours / total_reported_hours END AS utilization_percentage FROM base ORDER BY date\nGlobalUtilizationMetric, query: , base AS ( SELECT e.spent_date AS date, SUM(CASE WHEN e.billable THEN CAST(e.hours AS FLOAT64) ELSE 0 END) AS total_billable_hours, SUM(CAST(e.hours AS FLOAT64)) AS total_reported_hours FROM `timetracking_harvest_time_entries` e JOIN `workspaces_JX5RbhMht5KBHQTIJn148.timetracking_harvest_users` u ON CAST(JSON_EXTRACT_SCALAR(e.user, '$.id') AS INT64) = u.id WHERE u.is_contractor = TRUE AND e.spent_date BETWEEN DATE(PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterBeginStartDate}}')) AND DATE(PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterEndDate}}')) GROUP BY e.spent_date ) SELECT DATE_TRUNC(date, MONTH) AS date, CASE WHEN SUM(total_reported_hours) = 0 THEN 0 ELSE SUM(total_billable_hours) / SUM(total_reported_hours) END AS value FROM base GROUP BY date ORDER BY date\naccounting_bank_transactions (1 rows)\naccounting_bank_transfers (1 rows)\naccounting_contacts (7239 rows)\naccounting_invoices (1836 rows)\naccounting_payments (1 rows)\naccounting_users (1 rows)\ncrm_campaigns (1 rows)\ncrm_companies (1 rows)\ncrm_contacts (1 rows)\ncrm_deals (1 rows)\ncrm_users (1 rows)\nempty_table (0 rows)\ntimetracking_clients (99 rows)\ntimetracking_estimate_line_items (0 rows)\ntimetracking_estimates (0 rows)\ntimetracking_expense_categories (0 rows)\ntimetracking_expenses (0 rows)\ntimetracking_harvest_billable_rates (0 rows)\ntimetracking_harvest_clients (0 rows)\ntimetracking_harvest_company (1 rows)\ntimetracking_harvest_company_airbyte_tmp (0 rows)\ntimetracking_harvest_contacts (0 rows)\ntimetracking_harvest_cost_rates (0 rows)\ntimetracking_harvest_estimate_item_categories (0 rows)\ntimetracking_harvest_estimate_messages (0 rows)\ntimetracking_harvest_estimates (0 rows)\ntimetracking_harvest_expense_categories (0 rows)\ntimetracking_harvest_expenses (0 rows)\ntimetracking_harvest_expenses_categories (0 rows)\ntimetracking_harvest_expenses_clients (0 rows)\ntimetracking_harvest_expenses_projects (0 rows)\ntimetracking_harvest_expenses_team (0 rows)\ntimetracking_harvest_invoice_item_categories (0 rows)\ntimetracking_harvest_invoice_messages (0 rows)\ntimetracking_harvest_invoice_payments (0 rows)\ntimetracking_harvest_invoices (0 rows)\ntimetracking_harvest_project_assignments (0 rows)\ntimetracking_harvest_project_budget (136 rows)\ntimetracking_harvest_project_budget_airbyte_tmp (0 rows)\ntimetracking_harvest_projects (0 rows)\ntimetracking_harvest_roles (0 rows)\ntimetracking_harvest_task_assignments (0 rows)\ntimetracking_harvest_tasks (0 rows)\ntimetracking_harvest_time_clients (1 rows)\ntimetracking_harvest_time_clients_airbyte_tmp (0 rows)\ntimetracking_harvest_time_entries (0 rows)\ntimetracking_harvest_time_projects (1 rows)\ntimetracking_harvest_time_projects_airbyte_tmp (0 rows)\ntimetracking_harvest_time_tasks (1 rows)\ntimetracking_harvest_time_tasks_airbyte_tmp (0 rows)\ntimetracking_harvest_time_team (3 rows)\ntimetracking_harvest_time_team_airbyte_tmp (0 rows)\ntimetracking_harvest_uninvoiced (42 rows)\ntimetracking_harvest_uninvoiced_airbyte_tmp (0 rows)\ntimetracking_harvest_user_assignments (0 rows)\ntimetracking_harvest_users (0 rows)\ntimetracking_invoice_line_items (0 rows)\ntimetracking_invoices (0 rows)\ntimetracking_projects (260 rows)\ntimetracking_tasks (0 rows)\ntimetracking_time_entries (80000 rows)\ntimetracking_user_project_assignments (0 rows)\ntimetracking_users (678 rows)",
        },
        {
          state: 'result',
          step: 0,
          toolCallId: 'call_yevT5bLmy9xO3EJlTCdfZoeF',
          toolName: 'getTableSchema',
          args: {
            tableNames: ['timetracking_time_entries'],
          },
          result:
            '{"column_name":["BillableRate","ClientId","CostRate","Hours","Id","IsBillable","IsBilled","ProjectId","SpentDate","TaskId","UserId"],"data_type":["FLOAT64","STRING","FLOAT64","INT64","INT64","BOOL","BOOL","STRING","DATE","STRING","STRING"]}',
        },
        {
          state: 'result',
          step: 1,
          toolCallId: 'call_2shHrUSjngn89h6EsmmF0Ewp',
          toolName: 'askQuestions',
          args: {
            questions: [
              {
                id: 'metric_target',
                question:
                  'What is the **target utilization rate** for this KPI? (e.g., 0.8 for 80%)',
                options: ['0.7', '0.75', '0.8', '0.85', '0.9'],
                allowMultiple: false,
              },
              {
                id: 'granularity',
                question:
                  'What is the preferred **granularity** for the utilization rate KPI?',
                options: ['Day', 'Week', 'Month', 'Quarter', 'Year'],
                allowMultiple: false,
              },
            ],
          },
          result: [
            {
              id: 'metric_target',
              selectedOptions: ['0.85'],
              customAnswer: '',
            },
            {
              id: 'granularity',
              selectedOptions: ['Month'],
              customAnswer: '',
            },
          ],
        },
        {
          state: 'result',
          step: 2,
          toolCallId: 'call_Rd3hGpryEizWAxs90SzRP8cr',
          toolName: 'think',
          args: {
            thought:
              'User wants the utilization rate KPI for all employees using the table timetracking_time_entries.\n\nTarget utilization rate is 0.85 (85%).\nPreferred granularity is Month.\n\nSchema of timetracking_time_entries:\n- Hours (INT64)\n- IsBillable (BOOL)\n- SpentDate (DATE)\n- UserId (STRING)\n\nPlan:\n- Calculate utilization rate as sum of billable hours / sum of total hours.\n- Filter data by date range using SpentDate.\n- Aggregate by the user selected granularity (Month).\n- Create the KPI with appropriate SQL CTEs (kpi_target, base, metric).\n- Use 0.85 as the fixed target.\n\nNext step: write the KPI query.',
          },
          result: 'done',
        },
        {
          state: 'result',
          step: 3,
          toolCallId: 'call_pHodJ3l9ainKoEzDYrrwT7iZ',
          toolName: 'saveKPIQuery',
          args: {
            description:
              'KPI for utilization rate of all employees based on timetracking_time_entries. Calculated as the sum of billable hours divided by the sum of total hours per month. Target utilization rate is set as 85%.',
            granularity: 'Month',
            targetQuery: 'SELECT 0.85 AS target',
            query:
              ", base AS ( SELECT SpentDate AS date, SUM(CAST(CASE WHEN IsBillable THEN Hours ELSE 0 END AS FLOAT64)) AS total_billable_hours, SUM(CAST(Hours AS FLOAT64)) AS total_hours FROM timetracking_time_entries WHERE SpentDate BETWEEN DATE(PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterBeginStartDate}}')) AND DATE(PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterEndDate}}')) GROUP BY SpentDate ) SELECT DATE_TRUNC(date, {{FilterInterval}}) AS date, CASE WHEN SUM(total_hours) = 0 THEN 0 ELSE SUM(total_billable_hours) / SUM(total_hours) END AS value, MAX(target) AS target FROM base CROSS JOIN (SELECT target FROM kpi_target) GROUP BY DATE_TRUNC(date, {{FilterInterval}}) ORDER BY date;",
            name: 'EmployeeUtilizationRate_Metric',
          },
          result: 'done',
        },
      ],
      revisionId: 'r8MSBSYQW6OQcArB',
    },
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
    error,
    status,
    stop,
    setMessages,
    addToolResult,
    handleInputChange: _handleInputChange,
    handleSubmit,
    reload,
    setData,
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
      (part): part is ToolInvocationUIPart =>
        part.type === 'tool-invocation' &&
        part.toolInvocation.state === 'call' &&
        toolsRequiringConfirmationKeys.includes(part.toolInvocation.toolName)
    )
  );

  // const [deepAnalysis, setDeepAnalysis] = useState(false);

  const handleInputChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setInput(event.target.value);
    },
    [setInput]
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

    append({ content: input, role: 'user' }, { data });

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
  const forceUpdateState = useCallback(() => forceUpdate({}), []);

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

  const chatContextValue = useMemo(
    () => ({
      append,
      stop,
      setMessages,
      addToolResult,
      handleInputChange,
      handleSubmit,
      setInput,
      reload,
      setData,
      status,
      error,
    }),
    [
      append,
      stop,
      setMessages,
      addToolResult,
      handleInputChange,
      handleSubmit,
      setInput,
      reload,
      setData,
      status,
      error,
    ]
  );

  return (
    <ChatProvider value={chatContextValue}>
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
              value={input}
              onChange={handleInputChange}
              onSubmit={handleSubmitMessage}
              loading={isLoading}
              onStop={stop}
            >
              <div className="flex flex-col gap-2 w-full">
                <div className="scale-90 origin-top-left -mt-2 -ml-2 pb-2">
                  <GlobalFilters />
                </div>
                {/* <div className="flex justify-between w-full mb-2">
                  <ChatAIContext className="self-start relative z-10" />
                </div> */}
              </div>

              <div className="flex w-full items-start gap-2">
                <div className="border rounded-full size-6 flex items-center justify-center mt-0.5">
                  <ToolCallConfirmation className="ml-auto relative z-10" />
                </div>

                <ChatInputTextArea placeholder="Type a message..." />
              </div>

              <div className="flex gap-0 flex-row-reverse w-full">
                <ChatInputSubmit />
                <Button variant="link" size="sm" onClick={handleClearChat}>
                  Clear
                </Button>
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
    </ChatProvider>
  );
}
type Part =
  | TextUIPart
  | ReasoningUIPart
  | ToolInvocationUIPart
  | SourceUIPart
  | FileUIPart
  | StepStartUIPart;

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
    case 'showKPI':
      return <ShowKPITool toolInvocation={toolInvocation} />;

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
