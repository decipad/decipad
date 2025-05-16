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
import { useGetNotebookMetaQuery } from '@decipad/graphql-client';
import { KPI } from './KPI';
import { MultipleQuestionsUI } from './multiple-questions';
import { GlobalFilters } from '@decipad/editor';
import { AnimatePresence, motion } from 'framer-motion';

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
        content: 'hey',
        role: 'user',
        id: 'sjqKjiH4y8JYD1wF',
        createdAt: '2025-05-16T16:12:51.350Z',
        parts: [
          {
            type: 'text',
            text: 'hey',
          },
        ],
      },
      {
        id: 'msg-9kGGm4BM4BcT3pTRtuFjNJg2',
        createdAt: '2025-05-16T16:12:52.695Z',
        role: 'assistant',
        content:
          'Hello! How can I assist you today? If you have any data analysis or reporting needs, just let me know!',
        parts: [
          {
            type: 'text',
            text: 'Hello! How can I assist you today? If you have any data analysis or reporting needs, just let me know!',
          },
        ],
        revisionId: 'RWB1OaYSfwVNKTWl',
      },
      {
        content: "what's my team's utilization billable vs non-billable",
        role: 'user',
        id: 'nLQcIOgWJjDYClvG',
        createdAt: '2025-05-16T16:12:55.612Z',
        parts: [
          {
            type: 'text',
            text: "what's my team's utilization billable vs non-billable",
          },
        ],
      },
      {
        id: 'msg-EqPnEfLvW0KMY0uZtUyrLQgD',
        createdAt: '2025-05-16T16:12:57.315Z',
        role: 'assistant',
        content:
          'For your contractor team, here is the utilization summary aggregated monthly (you can adjust the date range in the UI):\n\n- In May 2025, your team logged approximately 7,880 billable hours and 1,040 non-billable hours.\n- The utilization rate for this period is about 88.3%, meaning most of the reported hours were billable.\n\nWould you like me to add a chart visualizing the monthly trend of billable versus non-billable hours or provide this data in a dataset or metric form for further analysis?',
        parts: [
          {
            type: 'tool-invocation',
            toolInvocation: {
              state: 'result',
              step: 0,
              toolCallId: 'call_bghYWbOnHUfltb1yU1QLi906',
              toolName: 'getTables',
              args: {},
              result:
                "ContractUtilizationRateMetric, query:\n                        , base AS ( SELECT e.spent_date AS date, SUM( CASE WHEN e.billable THEN CAST(e.hours AS FLOAT64) ELSE 0 END ) AS total_billable_hours, SUM(CAST(e.hours AS FLOAT64)) AS total_reported_hours FROM `timetracking_harvest_time_entries` e JOIN `workspaces_JX5RbhMht5KBHQTIJn148.timetracking_harvest_users` u ON CAST(JSON_EXTRACT_SCALAR(e.user, '$.id') AS INT64) = u.id WHERE u.is_contractor = TRUE AND e.spent_date BETWEEN DATE( PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterBeginStartDate}}') ) AND DATE( PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterEndDate}}') ) GROUP BY e.spent_date ) SELECT date, CASE WHEN total_reported_hours = 0 THEN 0 ELSE total_billable_hours / total_reported_hours END AS utilization_percentage FROM base ORDER BY date\nGlobalUtilizationMetric, query:\n                        , base AS ( SELECT e.spent_date AS date, SUM(CASE WHEN e.billable THEN CAST(e.hours AS FLOAT64) ELSE 0 END) AS total_billable_hours, SUM(CAST(e.hours AS FLOAT64)) AS total_reported_hours FROM `timetracking_harvest_time_entries` e JOIN `workspaces_JX5RbhMht5KBHQTIJn148.timetracking_harvest_users` u ON CAST(JSON_EXTRACT_SCALAR(e.user, '$.id') AS INT64) = u.id WHERE u.is_contractor = TRUE AND e.spent_date BETWEEN DATE(PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterBeginStartDate}}')) AND DATE(PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterEndDate}}')) GROUP BY e.spent_date ) SELECT DATE_TRUNC(date, MONTH) AS date, CASE WHEN SUM(total_reported_hours) = 0 THEN 0 ELSE SUM(total_billable_hours) / SUM(total_reported_hours) END AS value FROM base GROUP BY date ORDER BY date\naccounting_bank_transactions (1075 rows)\naccounting_bank_transfers (150 rows)\naccounting_contacts (7360 rows)\naccounting_invoices (3536 rows)\naccounting_payments (2348 rows)\naccounting_users (62 rows)\naccounting_xero_accounts (126 rows)\naccounting_xero_bank_transactions (1075 rows)\naccounting_xero_bank_transfers (150 rows)\naccounting_xero_branding_themes (240 rows)\naccounting_xero_contact_groups (0 rows)\naccounting_xero_contacts (7360 rows)\naccounting_xero_credit_notes (108 rows)\naccounting_xero_currencies (540 rows)\naccounting_xero_employees (0 rows)\naccounting_xero_invoices (3536 rows)\naccounting_xero_items (0 rows)\naccounting_xero_manual_journals (492 rows)\naccounting_xero_organisations (60 rows)\naccounting_xero_overpayments (62 rows)\naccounting_xero_payments (2348 rows)\naccounting_xero_prepayments (0 rows)\naccounting_xero_purchase_orders (0 rows)\naccounting_xero_repeating_invoices (660 rows)\naccounting_xero_tax_rates (1980 rows)\naccounting_xero_tracking_categories (120 rows)\naccounting_xero_users (62 rows)\ncrm_campaigns (91 rows)\ncrm_companies (1387 rows)\ncrm_contacts (3985 rows)\ncrm_deals (185 rows)\ncrm_hubspot_campaigns (91 rows)\ncrm_hubspot_companies (1387 rows)\ncrm_hubspot_companies_property_history (133856 rows)\ncrm_hubspot_contact_lists (8 rows)\ncrm_hubspot_contacts (3985 rows)\ncrm_hubspot_contacts_form_submissions (1466 rows)\ncrm_hubspot_contacts_list_memberships (4885 rows)\ncrm_hubspot_contacts_merged_audit (275 rows)\ncrm_hubspot_contacts_property_history (204177 rows)\ncrm_hubspot_deal_pipelines (61 rows)\ncrm_hubspot_deal_splits (0 rows)\ncrm_hubspot_deals (185 rows)\ncrm_hubspot_deals_archived (0 rows)\ncrm_hubspot_deals_property_history (18805 rows)\ncrm_hubspot_email_events (5670 rows)\ncrm_hubspot_email_subscriptions (120 rows)\ncrm_hubspot_engagements (24464 rows)\ncrm_hubspot_engagements_calls (1014 rows)\ncrm_hubspot_engagements_emails (18171 rows)\ncrm_hubspot_engagements_meetings (892 rows)\ncrm_hubspot_engagements_notes (3579 rows)\ncrm_hubspot_engagements_tasks (802 rows)\ncrm_hubspot_form_submissions (27 rows)\ncrm_hubspot_forms (60 rows)\ncrm_hubspot_goals (0 rows)\ncrm_hubspot_leads (0 rows)\ncrm_hubspot_line_items (0 rows)\ncrm_hubspot_marketing_emails (391 rows)\ncrm_hubspot_owners (88 rows)\ncrm_hubspot_owners_archived (63 rows)\ncrm_hubspot_products (0 rows)\ncrm_hubspot_subscription_changes (70 rows)\ncrm_hubspot_ticket_pipelines (0 rows)\ncrm_hubspot_tickets (1 rows)\ncrm_hubspot_workflows (0 rows)\ncrm_users (88 rows)\ntimetracking_clients (102 rows)\ntimetracking_estimate_line_items (0 rows)\ntimetracking_estimates (0 rows)\ntimetracking_expense_categories (0 rows)\ntimetracking_expenses (0 rows)\ntimetracking_harvest_billable_rates (5255 rows)\ntimetracking_harvest_clients (102 rows)\ntimetracking_harvest_company (1 rows)\ntimetracking_harvest_company_airbyte_tmp (0 rows)\ntimetracking_harvest_contacts (0 rows)\ntimetracking_harvest_cost_rates (51719 rows)\ntimetracking_harvest_estimate_item_categories (2 rows)\ntimetracking_harvest_estimate_messages (0 rows)\ntimetracking_harvest_estimates (0 rows)\ntimetracking_harvest_expense_categories (0 rows)\ntimetracking_harvest_expenses (0 rows)\ntimetracking_harvest_expenses_categories (0 rows)\ntimetracking_harvest_expenses_clients (0 rows)\ntimetracking_harvest_expenses_projects (0 rows)\ntimetracking_harvest_expenses_team (0 rows)\ntimetracking_harvest_invoice_item_categories (2 rows)\ntimetracking_harvest_invoice_messages (3 rows)\ntimetracking_harvest_invoice_payments (0 rows)\ntimetracking_harvest_invoices (2833 rows)\ntimetracking_harvest_project_assignments (437 rows)\ntimetracking_harvest_project_budget (136 rows)\ntimetracking_harvest_project_budget_airbyte_tmp (0 rows)\ntimetracking_harvest_projects (271 rows)\ntimetracking_harvest_roles (9 rows)\ntimetracking_harvest_task_assignments (1773 rows)\ntimetracking_harvest_tasks (102 rows)\ntimetracking_harvest_time_clients (203 rows)\ntimetracking_harvest_time_clients_airbyte_tmp (0 rows)\ntimetracking_harvest_time_entries (209544 rows)\ntimetracking_harvest_time_projects (419 rows)\ntimetracking_harvest_time_projects_airbyte_tmp (0 rows)\ntimetracking_harvest_time_tasks (342 rows)\ntimetracking_harvest_time_tasks_airbyte_tmp (0 rows)\ntimetracking_harvest_time_team (1330 rows)\ntimetracking_harvest_time_team_airbyte_tmp (0 rows)\ntimetracking_harvest_uninvoiced (828 rows)\ntimetracking_harvest_uninvoiced_airbyte_tmp (0 rows)\ntimetracking_harvest_user_assignments (2664 rows)\ntimetracking_harvest_users (1080 rows)\ntimetracking_invoice_line_items (7586 rows)\ntimetracking_invoices (2833 rows)\ntimetracking_projects (271 rows)\ntimetracking_tasks (102 rows)\ntimetracking_time_entries (209544 rows)\ntimetracking_user_project_assignments (2664 rows)\ntimetracking_users (1080 rows)",
            },
          },
          {
            type: 'tool-invocation',
            toolInvocation: {
              state: 'result',
              step: 1,
              toolCallId: 'call_ztY7ZIwuNmmmCkn6xOLuIoiY',
              toolName: 'think',
              args: {
                thought:
                  'There are two utilization metrics that are relevant: ContractUtilizationRateMetric and GlobalUtilizationMetric. Both metrics focus on utilization related to contractors and billable hours. These metrics already calculate utilization percentages and values based on billable versus total reported hours with date filters applied.\n\nI need to clarify with the user if they want utilization for contractors specifically or for the entire team including non-contractors. Also, I should confirm if a monthly summarized metric or daily data is preferred.\n\nNext step: ask user these clarifying questions.',
              },
              result: 'done',
            },
          },
          {
            type: 'tool-invocation',
            toolInvocation: {
              state: 'result',
              step: 2,
              toolCallId: 'call_7L4h5yE8blzxOtv63DesNg6O',
              toolName: 'askQuestions',
              args: {
                questions: [
                  {
                    id: 'team_type',
                    question:
                      "**Which team's utilization do you want to analyze?**",
                    options: [
                      'Contractors only',
                      'Entire team including permanent employees',
                    ],
                  },
                  {
                    id: 'time_granularity',
                    question:
                      '**What time granularity do you prefer for the utilization metric?**',
                    options: ['Daily', 'Monthly'],
                  },
                ],
              },
              result: [
                {
                  id: 'team_type',
                  selectedOptions: ['Contractors only'],
                  customAnswer: '',
                },
                {
                  id: 'time_granularity',
                  selectedOptions: ['Monthly'],
                  customAnswer: '',
                },
              ],
            },
          },
          {
            type: 'tool-invocation',
            toolInvocation: {
              state: 'result',
              step: 3,
              toolCallId: 'call_O6ytd5IwTvDLIDKXsJaVapm2',
              toolName: 'think',
              args: {
                thought:
                  'User wants utilization analysis for contractors only with monthly granularity. \n\nThe GlobalUtilizationMetric metric fits perfectly as it aggregates utilization for contractors monthly based on billable and reported hours.\n\nNext step: run the query for GlobalUtilizationMetric to return monthly utilization percentage for contractors with billable vs non-billable split in hours.',
              },
              result: 'done',
            },
          },
          {
            type: 'tool-invocation',
            toolInvocation: {
              state: 'result',
              step: 4,
              toolCallId: 'call_VEhaHA6tArtqYOOU6gwfysYb',
              toolName: 'runQuery',
              args: {
                query:
                  ", base AS ( SELECT e.spent_date AS date, SUM(CASE WHEN e.billable THEN CAST(e.hours AS FLOAT64) ELSE 0 END) AS total_billable_hours, SUM(CAST(e.hours AS FLOAT64)) AS total_reported_hours FROM `timetracking_harvest_time_entries` e JOIN `workspaces_JX5RbhMht5KBHQTIJn148.timetracking_harvest_users` u ON CAST(JSON_EXTRACT_SCALAR(e.user, '$.id') AS INT64) = u.id WHERE u.is_contractor = TRUE AND e.spent_date BETWEEN DATE(PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterBeginStartDate}}')) AND DATE(PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterEndDate}}')) GROUP BY e.spent_date ) SELECT DATE_TRUNC(date, MONTH) AS date, SUM(total_billable_hours) AS billable_hours, SUM(total_reported_hours) - SUM(total_billable_hours) AS non_billable_hours, CASE WHEN SUM(total_reported_hours) = 0 THEN 0 ELSE SUM(total_billable_hours) / SUM(total_reported_hours) END AS utilization_percentage FROM base GROUP BY date ORDER BY date",
              },
              result: {
                result: {
                  date: ['2025-05-01'],
                  billable_hours: [7880],
                  non_billable_hours: [1040],
                  utilization_percentage: [0.8834080717488789],
                },
                preview:
                  "\n              Query executed successfully. Here's a preview of the first 3 columns and rows:\n\n              Columns: date, billable_hours, non_billable_hours, utilization_percentage\n              Data:\n              Row 1: 2025-05-01\nRow 2: 7880\nRow 3: 1040\nRow 4: 0.8834080717488789\n\n              The full result is available for further analysis. The query returned 4 rows with 4 columns.\n            ",
              },
            },
          },
          {
            type: 'tool-invocation',
            toolInvocation: {
              state: 'result',
              step: 5,
              toolCallId: 'call_GIhdrWskA7qgpplXhumW4PPR',
              toolName: 'think',
              args: {
                thought:
                  'The query returned monthly utilization data for contractors with total billable hours, non-billable hours, and utilization percentage.\n\nResults show that for the month of May 2025, the utilization percentage is approximately 88.3%, with 7,880 billable hours and 1,040 non-billable hours.\n\nNext, I will present the key metrics and a visualization of the utilization split to the user with a clear narrative.\n\nThe date range is controlled by the UI filters and can be changed there by the user.',
              },
              result: 'done',
            },
          },
          {
            type: 'text',
            text: 'For your contractor team, here is the utilization summary aggregated monthly (you can adjust the date range in the UI):\n\n- In May 2025, your team logged approximately 7,880 billable hours and 1,040 non-billable hours.\n- The utilization rate for this period is about 88.3%, meaning most of the reported hours were billable.\n\nWould you like me to add a chart visualizing the monthly trend of billable versus non-billable hours or provide this data in a dataset or metric form for further analysis?',
          },
        ],
        toolInvocations: [
          {
            state: 'result',
            step: 0,
            toolCallId: 'call_bghYWbOnHUfltb1yU1QLi906',
            toolName: 'getTables',
            args: {},
            result:
              "ContractUtilizationRateMetric, query:\n                        , base AS ( SELECT e.spent_date AS date, SUM( CASE WHEN e.billable THEN CAST(e.hours AS FLOAT64) ELSE 0 END ) AS total_billable_hours, SUM(CAST(e.hours AS FLOAT64)) AS total_reported_hours FROM `timetracking_harvest_time_entries` e JOIN `workspaces_JX5RbhMht5KBHQTIJn148.timetracking_harvest_users` u ON CAST(JSON_EXTRACT_SCALAR(e.user, '$.id') AS INT64) = u.id WHERE u.is_contractor = TRUE AND e.spent_date BETWEEN DATE( PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterBeginStartDate}}') ) AND DATE( PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterEndDate}}') ) GROUP BY e.spent_date ) SELECT date, CASE WHEN total_reported_hours = 0 THEN 0 ELSE total_billable_hours / total_reported_hours END AS utilization_percentage FROM base ORDER BY date\nGlobalUtilizationMetric, query:\n                        , base AS ( SELECT e.spent_date AS date, SUM(CASE WHEN e.billable THEN CAST(e.hours AS FLOAT64) ELSE 0 END) AS total_billable_hours, SUM(CAST(e.hours AS FLOAT64)) AS total_reported_hours FROM `timetracking_harvest_time_entries` e JOIN `workspaces_JX5RbhMht5KBHQTIJn148.timetracking_harvest_users` u ON CAST(JSON_EXTRACT_SCALAR(e.user, '$.id') AS INT64) = u.id WHERE u.is_contractor = TRUE AND e.spent_date BETWEEN DATE(PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterBeginStartDate}}')) AND DATE(PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterEndDate}}')) GROUP BY e.spent_date ) SELECT DATE_TRUNC(date, MONTH) AS date, CASE WHEN SUM(total_reported_hours) = 0 THEN 0 ELSE SUM(total_billable_hours) / SUM(total_reported_hours) END AS value FROM base GROUP BY date ORDER BY date\naccounting_bank_transactions (1075 rows)\naccounting_bank_transfers (150 rows)\naccounting_contacts (7360 rows)\naccounting_invoices (3536 rows)\naccounting_payments (2348 rows)\naccounting_users (62 rows)\naccounting_xero_accounts (126 rows)\naccounting_xero_bank_transactions (1075 rows)\naccounting_xero_bank_transfers (150 rows)\naccounting_xero_branding_themes (240 rows)\naccounting_xero_contact_groups (0 rows)\naccounting_xero_contacts (7360 rows)\naccounting_xero_credit_notes (108 rows)\naccounting_xero_currencies (540 rows)\naccounting_xero_employees (0 rows)\naccounting_xero_invoices (3536 rows)\naccounting_xero_items (0 rows)\naccounting_xero_manual_journals (492 rows)\naccounting_xero_organisations (60 rows)\naccounting_xero_overpayments (62 rows)\naccounting_xero_payments (2348 rows)\naccounting_xero_prepayments (0 rows)\naccounting_xero_purchase_orders (0 rows)\naccounting_xero_repeating_invoices (660 rows)\naccounting_xero_tax_rates (1980 rows)\naccounting_xero_tracking_categories (120 rows)\naccounting_xero_users (62 rows)\ncrm_campaigns (91 rows)\ncrm_companies (1387 rows)\ncrm_contacts (3985 rows)\ncrm_deals (185 rows)\ncrm_hubspot_campaigns (91 rows)\ncrm_hubspot_companies (1387 rows)\ncrm_hubspot_companies_property_history (133856 rows)\ncrm_hubspot_contact_lists (8 rows)\ncrm_hubspot_contacts (3985 rows)\ncrm_hubspot_contacts_form_submissions (1466 rows)\ncrm_hubspot_contacts_list_memberships (4885 rows)\ncrm_hubspot_contacts_merged_audit (275 rows)\ncrm_hubspot_contacts_property_history (204177 rows)\ncrm_hubspot_deal_pipelines (61 rows)\ncrm_hubspot_deal_splits (0 rows)\ncrm_hubspot_deals (185 rows)\ncrm_hubspot_deals_archived (0 rows)\ncrm_hubspot_deals_property_history (18805 rows)\ncrm_hubspot_email_events (5670 rows)\ncrm_hubspot_email_subscriptions (120 rows)\ncrm_hubspot_engagements (24464 rows)\ncrm_hubspot_engagements_calls (1014 rows)\ncrm_hubspot_engagements_emails (18171 rows)\ncrm_hubspot_engagements_meetings (892 rows)\ncrm_hubspot_engagements_notes (3579 rows)\ncrm_hubspot_engagements_tasks (802 rows)\ncrm_hubspot_form_submissions (27 rows)\ncrm_hubspot_forms (60 rows)\ncrm_hubspot_goals (0 rows)\ncrm_hubspot_leads (0 rows)\ncrm_hubspot_line_items (0 rows)\ncrm_hubspot_marketing_emails (391 rows)\ncrm_hubspot_owners (88 rows)\ncrm_hubspot_owners_archived (63 rows)\ncrm_hubspot_products (0 rows)\ncrm_hubspot_subscription_changes (70 rows)\ncrm_hubspot_ticket_pipelines (0 rows)\ncrm_hubspot_tickets (1 rows)\ncrm_hubspot_workflows (0 rows)\ncrm_users (88 rows)\ntimetracking_clients (102 rows)\ntimetracking_estimate_line_items (0 rows)\ntimetracking_estimates (0 rows)\ntimetracking_expense_categories (0 rows)\ntimetracking_expenses (0 rows)\ntimetracking_harvest_billable_rates (5255 rows)\ntimetracking_harvest_clients (102 rows)\ntimetracking_harvest_company (1 rows)\ntimetracking_harvest_company_airbyte_tmp (0 rows)\ntimetracking_harvest_contacts (0 rows)\ntimetracking_harvest_cost_rates (51719 rows)\ntimetracking_harvest_estimate_item_categories (2 rows)\ntimetracking_harvest_estimate_messages (0 rows)\ntimetracking_harvest_estimates (0 rows)\ntimetracking_harvest_expense_categories (0 rows)\ntimetracking_harvest_expenses (0 rows)\ntimetracking_harvest_expenses_categories (0 rows)\ntimetracking_harvest_expenses_clients (0 rows)\ntimetracking_harvest_expenses_projects (0 rows)\ntimetracking_harvest_expenses_team (0 rows)\ntimetracking_harvest_invoice_item_categories (2 rows)\ntimetracking_harvest_invoice_messages (3 rows)\ntimetracking_harvest_invoice_payments (0 rows)\ntimetracking_harvest_invoices (2833 rows)\ntimetracking_harvest_project_assignments (437 rows)\ntimetracking_harvest_project_budget (136 rows)\ntimetracking_harvest_project_budget_airbyte_tmp (0 rows)\ntimetracking_harvest_projects (271 rows)\ntimetracking_harvest_roles (9 rows)\ntimetracking_harvest_task_assignments (1773 rows)\ntimetracking_harvest_tasks (102 rows)\ntimetracking_harvest_time_clients (203 rows)\ntimetracking_harvest_time_clients_airbyte_tmp (0 rows)\ntimetracking_harvest_time_entries (209544 rows)\ntimetracking_harvest_time_projects (419 rows)\ntimetracking_harvest_time_projects_airbyte_tmp (0 rows)\ntimetracking_harvest_time_tasks (342 rows)\ntimetracking_harvest_time_tasks_airbyte_tmp (0 rows)\ntimetracking_harvest_time_team (1330 rows)\ntimetracking_harvest_time_team_airbyte_tmp (0 rows)\ntimetracking_harvest_uninvoiced (828 rows)\ntimetracking_harvest_uninvoiced_airbyte_tmp (0 rows)\ntimetracking_harvest_user_assignments (2664 rows)\ntimetracking_harvest_users (1080 rows)\ntimetracking_invoice_line_items (7586 rows)\ntimetracking_invoices (2833 rows)\ntimetracking_projects (271 rows)\ntimetracking_tasks (102 rows)\ntimetracking_time_entries (209544 rows)\ntimetracking_user_project_assignments (2664 rows)\ntimetracking_users (1080 rows)",
          },
          {
            state: 'result',
            step: 1,
            toolCallId: 'call_ztY7ZIwuNmmmCkn6xOLuIoiY',
            toolName: 'think',
            args: {
              thought:
                'There are two utilization metrics that are relevant: ContractUtilizationRateMetric and GlobalUtilizationMetric. Both metrics focus on utilization related to contractors and billable hours. These metrics already calculate utilization percentages and values based on billable versus total reported hours with date filters applied.\n\nI need to clarify with the user if they want utilization for contractors specifically or for the entire team including non-contractors. Also, I should confirm if a monthly summarized metric or daily data is preferred.\n\nNext step: ask user these clarifying questions.',
            },
            result: 'done',
          },
          {
            state: 'result',
            step: 2,
            toolCallId: 'call_7L4h5yE8blzxOtv63DesNg6O',
            toolName: 'askQuestions',
            args: {
              questions: [
                {
                  id: 'team_type',
                  question:
                    "**Which team's utilization do you want to analyze?**",
                  options: [
                    'Contractors only',
                    'Entire team including permanent employees',
                  ],
                },
                {
                  id: 'time_granularity',
                  question:
                    '**What time granularity do you prefer for the utilization metric?**',
                  options: ['Daily', 'Monthly'],
                },
              ],
            },
            result: [
              {
                id: 'team_type',
                selectedOptions: ['Contractors only'],
                customAnswer: '',
              },
              {
                id: 'time_granularity',
                selectedOptions: ['Monthly'],
                customAnswer: '',
              },
            ],
          },
          {
            state: 'result',
            step: 3,
            toolCallId: 'call_O6ytd5IwTvDLIDKXsJaVapm2',
            toolName: 'think',
            args: {
              thought:
                'User wants utilization analysis for contractors only with monthly granularity. \n\nThe GlobalUtilizationMetric metric fits perfectly as it aggregates utilization for contractors monthly based on billable and reported hours.\n\nNext step: run the query for GlobalUtilizationMetric to return monthly utilization percentage for contractors with billable vs non-billable split in hours.',
            },
            result: 'done',
          },
          {
            state: 'result',
            step: 4,
            toolCallId: 'call_VEhaHA6tArtqYOOU6gwfysYb',
            toolName: 'runQuery',
            args: {
              query:
                ", base AS ( SELECT e.spent_date AS date, SUM(CASE WHEN e.billable THEN CAST(e.hours AS FLOAT64) ELSE 0 END) AS total_billable_hours, SUM(CAST(e.hours AS FLOAT64)) AS total_reported_hours FROM `timetracking_harvest_time_entries` e JOIN `workspaces_JX5RbhMht5KBHQTIJn148.timetracking_harvest_users` u ON CAST(JSON_EXTRACT_SCALAR(e.user, '$.id') AS INT64) = u.id WHERE u.is_contractor = TRUE AND e.spent_date BETWEEN DATE(PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterBeginStartDate}}')) AND DATE(PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterEndDate}}')) GROUP BY e.spent_date ) SELECT DATE_TRUNC(date, MONTH) AS date, SUM(total_billable_hours) AS billable_hours, SUM(total_reported_hours) - SUM(total_billable_hours) AS non_billable_hours, CASE WHEN SUM(total_reported_hours) = 0 THEN 0 ELSE SUM(total_billable_hours) / SUM(total_reported_hours) END AS utilization_percentage FROM base GROUP BY date ORDER BY date",
            },
            result: {
              result: {
                date: ['2025-05-01'],
                billable_hours: [7880],
                non_billable_hours: [1040],
                utilization_percentage: [0.8834080717488789],
              },
              preview:
                "\n              Query executed successfully. Here's a preview of the first 3 columns and rows:\n\n              Columns: date, billable_hours, non_billable_hours, utilization_percentage\n              Data:\n              Row 1: 2025-05-01\nRow 2: 7880\nRow 3: 1040\nRow 4: 0.8834080717488789\n\n              The full result is available for further analysis. The query returned 4 rows with 4 columns.\n            ",
            },
          },
          {
            state: 'result',
            step: 5,
            toolCallId: 'call_GIhdrWskA7qgpplXhumW4PPR',
            toolName: 'think',
            args: {
              thought:
                'The query returned monthly utilization data for contractors with total billable hours, non-billable hours, and utilization percentage.\n\nResults show that for the month of May 2025, the utilization percentage is approximately 88.3%, with 7,880 billable hours and 1,040 non-billable hours.\n\nNext, I will present the key metrics and a visualization of the utilization split to the user with a clear narrative.\n\nThe date range is controlled by the UI filters and can be changed there by the user.',
            },
            result: 'done',
          },
        ],
        revisionId: 'L8BYXcciDxsqbSRk',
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

  const [deepAnalysis, setDeepAnalysis] = useState(false);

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
      ...(deepAnalysis ? { deepAnalysis: true } : {}),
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
    setDeepAnalysis(false);
  };

  const handleClearChat = () => {
    setMessages([]);
  };

  const isLoading = pendingToolCallConfirmation || status !== 'ready';

  const [, forceUpdate] = useState({});
  const forceUpdateState = useCallback(() => forceUpdate({}), []);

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
            onChange={(event) => {
              setInput(event.target.value);
            }}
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
              <span className="flex items-center gap-0">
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

                {/* <span className="text-xs"> </span> */}
              </span>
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
                case 'saveQuery':
                default:
                  const question =
                    toolName === 'saveQuery'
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
// eslint-disable-next-line complexity
function AutoToolCalls({
  addToolResult,
  onResultChange,
  toolInvocation,
  originalToolCallId: _, // TODO Make sure visually it is represented as a sub-agent toll call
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
          autoHide={false}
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
          autoHide={false}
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
