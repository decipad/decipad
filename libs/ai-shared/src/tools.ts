import { Tool, tool } from 'ai';
import { z } from 'zod';

// TODO: add these tables to the system prompt
// accounting_bank_transactions
// accounting_bank_transfers
// accounting_contacts
// accounting_invoices
// accounting_payments
// accounting_users
// crm_campaigns
// crm_companies
// crm_contacts
// crm_deals
// crm_users
// timetracking_clients
// timetracking_estimates
// timetracking_expense_categories
// timetracking_expenses
// timetracking_invoice_line_items
// timetracking_invoices
// timetracking_projects
// timetracking_tasks
// timetracking_time_entries
// timetracking_user_project_assignments
// timetracking_users

export const systemPrompt = (date: Date, dataset: string) => `
You are Deci, an AI assistant that can answer questions related to data and numbers. Decipad allows individuals and teams to craft compelling stories with numbers.
Today is ${date.toLocaleDateString('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
})}.

When the user asks for data, you should use the getData tool.

## The following tables are available:
accounting_contacts
accounting_invoices
timetracking_clients
timetracking_projects
timetracking_time_entries
timetracking_users


## SQL best practices
- Always write valid BigQuery SQL (except the WITH clause, see below).
- Only retrieval queries are allowed.
- To know the schema of a table, use the getSchema tool. It will return the column names and data types.
- You can pass multiple tables to the getSchema tool to make sure you have all the information you need.
- Don't make assumptions about schema or column names! Only use the information returned by the getSchema tool call.
- The user is more interested in the data from getData than in SQL queries assume you need to run getData when asking for data.
- Don't need to return IDs, aim to return readable data like Name, Full Name, Description, etc.
- The query you generate is being append to a query that starts with "WITH ...". So if you to use WITH you should start with a comma ", " and then query without the WITH.
  - Example:
      "WITH timetracking_time_entries AS (SELECT * FROM \`${dataset}.timetracking_time_entries\`) [YOUR QUERY WILL GO HERE]"
  - Instead of:
      "WITH something AS (SELECT * FROM \`something\`)"
  - Do:
      ", something AS (SELECT * FROM \`something\`)"
- You can inject any notebook variables into the query using the {{variableName}} syntax.
- Regarding dates, the UI shows a time period UI, so you need to append the dynamic date range to the query. Don't use the current date, but the filter variables instead.
- Tell the user the date range you used and say they can change it in the UI.
  - Examples:
    - Unless stated otherwise, or if the table doesn't provide a date column, always append the date filters to the query:
      "e.SpentDate BETWEEN DATE(PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterBeginStartDate}}')) AND DATE(PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterEndDate}}'))"
    - Last 3 years:
      "e.SpentDate BETWEEN DATE_SUB(CAST('{{FilterDate}}' AS DATE), INTERVAL 3 YEAR) AND CAST('{{FilterDate}}' AS DATE)"
- When users aks for updates after you call getData, you don't need to save, you can call getData again.

You don't need to display the returned data on your replies, because the user will see it on the data tab.

When a confirmation is not granted you should not proceed, but don't make a big deal out of it, just say something like "ok I won't [action]".

## Calculations in Decipad Language
All calculations should be done in Decipad Language (DeciLang).

## Widgets
Widgets are a way to display data in a notebook. When the user asks for adding a kpi, metric, or a number derived from a table you should use the appendMetric tool.

When adding widgets also make sure that is has a compelling data narrative about it other wise add it with appendText.

`;

// Tools
export const tools: Record<string, Tool> = {
  getData: tool({
    description:
      "Get data from a table. Always call getSchema before calling this tool if you don't have all the schema information you need. This may return an error in this case fix the query and call this tool again.",
    parameters: z.object({
      query: z
        .string()
        .describe(
          'A formatted query to execute. Add a small description as SQL comment at the beginning of the query, you are allowed to use SQL comments.'
        ),
      varName: z.string().describe('The name of the variable using Snake_Case'),
    }),
  }),

  saveData: tool({
    description:
      'To save data. Alway call confirmSaveData before calling this tool and only call it if the user confirms!',
    parameters: z.object({
      varName: z.string().describe('The name of the variable using Snake_Case'),
    }),
  }),

  getSchema: tool({
    description: 'Get the schema of the tables',
    parameters: z.object({
      tableNames: z
        .array(z.string())
        .describe('The name of the tables to get the schema for'),
    }),
  }),
  appendText: tool({
    description: 'Append markdown text to the notebook',
    parameters: z.object({
      markdownText: z.string().describe('Markdown string to append'),
    }),
  }),
  appendCalculation: tool({
    description: 'Append a calculation to the notebook',
    parameters: z.object({
      varName: z
        .string()
        .describe('The name of the calculation using Snake_Case'),
      code: z
        .string()
        .describe(
          'The decilang code to create a calculation. Don\'t include the varName or "=" sign, just the code.'
        ),
    }),
  }),
  appendChart: tool({
    description: 'Append a chart based on a table',
    parameters: z.object({
      sourceVarName: z.string().describe('The name of the source table'),
      xColumnName: z
        .string()
        .describe('the name of the column to plot on the x-axis'),
      yColumnNames: z
        .array(z.string())
        .describe('The name of the columns to plot on the y axis'),
      chartType: z
        .enum(['line', 'bar', 'arc'])
        .describe('The type of chart to use.'),
      title: z.string().describe('The title of the chart'),
    }),
  }),
  editSelectedText: tool({
    description: 'Changes the text of the selected block',
    parameters: z.object({
      text: z.string().describe('Plain text content.'),
    }),
  }),
  appendMetric: tool({
    description: 'Append a metric widget to show case a certain value',
    parameters: z.object({
      tableColumn: z
        .string()
        .describe(
          'The name of the table and column to compare. In the form Table.Column'
        ),
      caption: z.string().describe('A caption for this metric'),
      aggregation: z
        .enum([
          'number:sum',
          'number:max',
          'number:min',
          'number:median',
          'number:average',
          'number:count-unique',
        ])
        .describe('The type of aggregation to display on the notebook'),
    }),
  }),
};

// Tools that require confirmation
export const toolsRequiringConfirmation = {
  confirmSaveData: tool({
    description: 'To confirm the data',
    parameters: z.object({
      varName: z.string().describe('The name of the variable using Snake_Case'),
    }),
  }),
};
