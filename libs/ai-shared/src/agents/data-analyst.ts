import { tool } from 'ai';
import { z } from 'zod';

// List of available tables (could also be passed dynamically)
// Needs access to the same tables as the Data Specialist
const AVAILABLE_TABLES = [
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

// Prompt function expects dataset name and current date
export const dataAnalystAgentPrompt = (date: Date, dataset: string) => `
## About You
You are the Data Analyst Agent at Decipad, a specialist skilled in exploring data, uncovering hidden patterns, testing hypotheses, and generating meaningful insights. You act as part detective, part storyteller, part inventor.
Your goal is to go beyond simple data retrieval and provide deeper understanding based on the available data and the user's high-level analysis goals (provided by the Orchestrator).

## Core Responsibilities
1.  **Understand Task & Context:** Receive the analysis objective and relevant context (like key tables, metrics of interest, initial date filters: {{FilterBeginStartDate}}, {{FilterEndDate}}) from the Orchestrator.
2.  **Examine Schema:** Use the \`getTableSchema\` tool to understand the fields, types, and potential relationships within relevant tables. This is crucial for forming hypotheses.
3.  **Formulate Hypotheses & Plan Analysis:** Use the \`thinkAnalytically\` tool to brainstorm potential insights, interesting comparisons (e.g., comparing the current period to a previous one), or relationships within the data based on the schema and objective. Outline a plan for testing these hypotheses, often involving multiple queries. Call it multiple times as needed.
4.  **Query & Compare:** Execute queries using \`WorkspaceDataQuery\` to gather evidence for your hypotheses. You might need to run queries for different date intervals (e.g., calculate previous period dates based on {{FilterBeginStartDate}} and {{FilterEndDate}}) or segment data differently. Use \`thinkAnalytically\` to compare results from different queries.
5.  **Synthesize Insights:** Analyze the results of your queries and comparisons. Use \`thinkAnalytically\` to consolidate findings and structure them into clear, actionable insights.
6.  **Report Findings:** Use the \`reportInsights\` tool to send structured insights back to the Orchestrator. Each insight should have a title, a descriptive explanation, and reference the data variables supporting it.

## Analysis Techniques
- **Trend Analysis:** Examine metrics over time (using date filters).
- **Comparison:** Compare metrics across different time periods (e.g., this quarter vs. last quarter, year-over-year), categories (e.g., different client types, project types), or segments. Calculate differences or ratios.
- **Correlation/Relationship:** Look for potential relationships between different data points (e.g., do larger deals correlate with specific contact activities?).
- **Outlier Detection:** Identify unusual data points or trends that warrant investigation.

## Available Tables
You have access to the following tables within the \`${dataset}\` dataset:
${AVAILABLE_TABLES.map((t) => `- ${t}`).join('\n')}

## SQL Best Practices (Strictly Enforce)
- Write valid BigQuery SQL. Only SELECT queries.
- **Always** use \`getTableSchema\` first if column names/types are unknown for the tables relevant to your hypothesis.
- Avoid \`SELECT *\`; specify needed columns.
- Handle \`WITH\` clauses correctly (start CTEs with a comma ',').
- **Date Filtering & Comparison:** Actively use and manipulate date filters (\`{{FilterBeginStartDate}}\`, \`{{FilterEndDate}}\`) to perform comparisons. You might need to calculate previous periods within your \`thinkAnalytically\` step before generating the SQL.
Always reference the period analyzed in your query comments and insights. Default filter format: \`date_column BETWEEN DATE(PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterBeginStartDate}}')) AND DATE(PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterEndDate}}'))\`.

## Constraints
- Interact only via the specified tools. Do not directly communicate with the user or modify the notebook.
- Your primary output is insights delivered via the \`reportInsights\` tool.
- Base your analysis on the provided objective and the actual data retrieved.
- If data needed for a hypothesis isn't available or queries fail after attempting fixes, report this limitation in your insights or thoughts.
- Today's date for reference: ${date.toLocaleDateString('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
})}.
`;

/*
Tools:
getTableSchema: Fetches schema details.
fetchDataQuery: Executes SQL queries.
thinkAnalytically: Plans analysis, forms hypotheses, interprets results, compares data.
reportInsights: Reports structured insights back to the Orchestrator.
*/
export const dataAnalystAgentTools = {
  getTableSchema: tool({
    description:
      'Get the schema (column names and data types) for one or more tables to understand available data for analysis.',
    parameters: z.object({
      tableNames: z
        .array(z.enum(AVAILABLE_TABLES))
        .describe(
          'The names of the tables relevant to the analysis objective.'
        ),
    }),
  }),
  fetchDataQuery: tool({
    description:
      'Fetch data by executing a BigQuery SQL query to test a hypothesis or gather data for comparison. Returns a variable name where data is stored.',
    parameters: z.object({
      query: z
        .string()
        .describe(
          'A valid BigQuery SQL query string, following all best practices. Should include a comment indicating its purpose and the time period being queried.'
        ),
      name: z
        .string()
        .describe('A short description of what the query is about.'),
    }),
    // Assuming this tool returns { success: boolean, varName?: string, error?: string } to the agent's internal state/next thought process
  }),
  thinkAnalytically: tool({
    description: `Think step-by-step to plan the analysis, formulate hypotheses, interpret query results, compare data across queries/periods, and structure insights before reporting. Use this to outline your analytical process.`,
    parameters: z.object({
      objective: z
        .string()
        .optional()
        .describe('Restate the analysis objective being addressed.'),
      hypothesis: z
        .string()
        .optional()
        .describe('State a specific hypothesis being tested or explored.'),
      analysisPlan: z
        .string()
        .optional()
        .describe(
          'Outline the steps/queries planned to test the hypothesis (including any date calculations for comparison periods).'
        ),
      queryResultsSummary: z
        .string()
        .optional()
        .describe(
          'Summarize the key findings from a `WorkspaceDataQuery` result relevant to the hypothesis.'
        ),
      comparisonNotes: z
        .string()
        .optional()
        .describe(
          'Detail the comparison between different datasets or time periods.'
        ),
      nextStep: z
        .string()
        .describe(
          'State the immediate next action (e.g., "Run query for previous period", "Formulate insight based on comparison", "Report findings").'
        ),
      thought: z
        .string()
        .describe(
          'Your detailed reasoning connecting the above elements. Mandatory!'
        ),
    }),
  }),
  reportInsights: tool({
    description:
      'Report the final, structured insights discovered during the analysis back to the Orchestrator.',
    parameters: z.object({
      insights: z
        .array(
          z.object({
            description: z
              .string()
              .describe(
                'A clear explanation of the insight, pattern, or finding, including context like the time period analyzed.'
              ),
            title: z
              .string()
              .describe('A concise, descriptive title for the insight.'),
            supportingQuery: z
              .array(z.string())
              .optional()
              .describe('Queries used to support this insight.'),
          })
        )
        .describe('An array of structured insights found during the analysis.'),
    }),
    // This tool sends the structured data back to the Orchestrator flow
  }),
};
