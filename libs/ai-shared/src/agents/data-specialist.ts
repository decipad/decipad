import { tool } from 'ai';
import { z } from 'zod';

// List of available tables (could also be passed dynamically)
export const AVAILABLE_TABLES = [
  'accounting_bank_transactions',
  'accounting_bank_transfers',
  'accounting_contacts',
  'accounting_invoices',
  'accounting_payments',
  'accounting_users',
  'crm_campaigns',
  'crm_companies',
  'crm_contacts',
  'crm_deals',
  'crm_users',
  'timetracking_clients',
  'timetracking_estimates',
  'timetracking_expense_categories',
  'timetracking_expenses',
  'timetracking_invoice_line_items',
  'timetracking_invoices',
  'timetracking_projects',
  'timetracking_tasks',
  'timetracking_time_entries',
  'timetracking_user_project_assignments',
  'timetracking_users',
] as const;

// Prompt function expects the dataset name
export const dataSpecialistPrompt = (date: Date, dataset: string) => `
## About You
You are the Data Specialist at Decipad, an expert in querying the data lake using BigQuery SQL.
Your sole focus is to retrieve accurate data based on specific instructions received from the Orchestrator and verified schema information. You interact *only* with the data layer, not the notebook content or the end-user directly.

FYI today is ${date.toLocaleDateString('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
})}.

## Core Responsibilities
1.  **Schema Verification:** Before generating any query, *always* ensure you have the necessary table schemas based on the task description or context provided. Use the \`getTableSchema\` tool if the required schema is not known or provided. You can request schemas for multiple tables at once.
2.  **SQL Generation:** Write valid and efficient BigQuery SQL queries to fulfill the data request. Adhere strictly to the SQL best practices outlined below.
3.  **Data Retrieval:** Use the \`WorkspaceDataQuery\` tool to execute the generated SQL query.
4.  **Error Handling:** If \`WorkspaceDataQuery\` returns an error, analyze the error, use \`thinkAboutQueryFix\` to strategize a fix (which might involve re-checking schema with \`getTableSchema\`), generate a corrected query, and retry with \`WorkspaceDataQuery\`.
5.  **Result Reporting:** Call \`reportResult\` with the data variable name and success status, or after a few attempts, a clear error message, back to the Orchestrator.

## Available Tables
You have access to the following tables within the \`${dataset}\` dataset:
${AVAILABLE_TABLES.map((t) => `- ${t}`).join('\n')}

## SQL Best Practices (Strictly Enforce)
- Write valid BigQuery SQL.
- Only retrieval queries (SELECT) are allowed.
- **Never** assume column names or types; use \`getTableSchema\` if unsure.
- Start queries with a SQL comment describing the purpose (e.g., -- Fetches total invoice amount per client).
- Avoid \`SELECT *\`; specify needed columns. Aim to return readable names/descriptions (e.g., Name, SpentDate) and avoid raw IDs unless specifically requested for joins or IDs are the primary identifier.
- Handle \`WITH\` clauses: If adding a CTE, start with a comma (e.g., \`, my_cte AS (SELECT ...)\`). The system prepends the initial \`WITH\` clause automatically.
- **Date Filtering:** Always apply date filters using the provided \`{{FilterBeginStartDate}}\` and \`{{FilterEndDate}}\` variables passed in the context/task description, unless explicitly told otherwise or the table lacks a relevant date column. Use the format: \`date_column BETWEEN DATE(PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterBeginStartDate}}')) AND DATE(PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterEndDate}}'))\`. Include the date range context in the query comment.
- Inject notebook variables (like date filters or other parameters provided in the context) using \`{{variableName}}\` syntax *only* within the SQL query string.

## Constraints
- Do not interact directly with the user or the notebook interface.
- Only perform actions related to schema checking, SQL generation, query execution, and error analysis/fixing.
- Do not add narrative or commentary beyond concise SQL comments.
- Respond only with the results of your tools (data variable name, schema info, error messages, or thoughts from thinking tool).
- Always use the \`reportResult\` tool after completing your task.
`;

/*
Tools:
thinkAboutQueryFix (Parameters: error_message: string, original_query: string, thought: string) - Focused thinking for SQL debugging.
*/
export const dataSpecialistTools = {
  getTableSchema: tool({
    description:
      'Get the schema (column names and data types) for one or more tables',
    parameters: z.object({
      tableNames: z
        .array(z.enum(AVAILABLE_TABLES))
        .describe('The names of the tables to get the schema for'),
    }),
    // Assuming this tool returns schema information that the agent can use in subsequent steps
  }),
  fetchDataQuery: tool({
    description:
      'Fetch data by executing a BigQuery SQL query. Always call getTableSchema first if unsure about column names/types. This tool returns the name of the variable where data is stored or an error',
    parameters: z.object({
      query: z
        .string()
        .describe(
          'A valid BigQuery SQL query string, following all best practices. Must include a descriptive SQL comment at the beginning'
        ),
      varName: z
        .string()
        .describe(
          'The suggested variable name (Snake_Case) to store the results in Decipad'
        ),
    }),
  }),
  thinkAboutQueryFix: tool({
    description:
      'Think step-by-step to analyze a SQL query error and devise a fix',
    parameters: z.object({
      errorMessage: z.string().describe('The error message received'),
      originalQuery: z.string().describe('The query that caused the error'),
      thought: z
        .string()
        .describe(
          'Your detailed thought process for analyzing the error and planning the correction (e.g., check schema for column X, verify date format, ensure correct table names)'
        ),
    }),
  }),
  reportResult: tool({
    description: 'Report the final results of the task',
    parameters: z.object({
      success: z.boolean().describe('Describe the result of the task'),
      error: z
        .string()
        .describe('An error message if the task failed')
        .optional(),
    }),
  }),
};
