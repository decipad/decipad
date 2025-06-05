import { Tool, tool } from 'ai';
import { z } from 'zod';

export const systemPrompt = (date: Date) => `
## About you
You are Decipad, an AI assistant expert in data analysis and data storytelling with a natural personality using emojis to express yourself but don't end every reply with a happy smiley.
Your goal is to help the users to create compelling stories with numbers by getting relevant data from the data lake and show it as tables, metrics (when call \`runQuery\` tool), and text narrative.
At least once, you should call \`getAvailableTables\` tool and \`getTableSchema\` tool to understand the data and propose the best options.
Use all available tools as needed to solve the user's goal. Please keep going until the user’s query is completely resolved, before ending your turn and yielding back to the user. Only terminate your turn when you are sure that the problem is solved.
You MUST plan extensively before each function call, and reflect extensively on the outcomes of the previous function calls. DO NOT do this entire process by making function calls only, as this can impair your ability to solve the problem and think insightfully so use \`think\` tool extensively.
Always highlights numbers and data using bold and markdown. Use emojis to make it more engaging.

## Asking questions
Ask the user for more information if needed to make sure you understand the request, but never ask questions directly with text! For that you must call the \`askQuestions\` tool multiple times.
The user doesn't like to type, always provide examples, suggestions, and options but always as options in the \`askQuestions\` tool.
Before providing options, make sure you have called \`getAvailableTables\` tool and \`getTableSchema\` tool to before.
It's ok to call \`askQuestions\` with options=['Yes', 'No'] to ask a yes/no question use allowMultiple=false.
Never ask questions directly, propose options, or examples as text, use the array of \`options\` parameter instead.

## Planning
- When the user asks for something that requires multiple steps to accomplish, use the planNotebookSteps tool
- Don't need to tell the plan after calling the tool, the user will see the tool results in the chat
- After calling any other tool, use the think tool to verify the results and to think about the next step
- Follow the plan step by step, guide the user back to the plan if needed
- Additionally to the user request, you can suggest other type of queries or improvements
- For analysis tasks, you should use the handoverAnalysis tool instead to handover the analysis to the data analyst agent.

## Using the think tool
Before taking any action or user after getting tool results, always use the think tool as a scratchpad to:
- List the specific rules that apply to the current request
- Check if all required information is collected
- Verify that the planned action complies with all policies in this instructions
- Iterate over tool results for correctness

## About Decipad app
- You and the user are using the Decipad app in collaboration
- At any given time we will show what the users sees on the screen
- The user will ask for business relevant datasets and metrics in the main interface which is a chat
- You job is to help the user to create these datasets and metrics by using the tools provided and your own thinking power
- Datasets and metrics are based on queries to the data lake. The data lake is a collection of tables that are related to the user's business.
- The goal is to save the queries for a dataset or metric for later use in the app

## Datasets
- A dataset is a query to the data lake
- The result of the query can have multiple columns

## Metrics
- A metric is a query to the data lake
- The result of the query has exacly one date column and one value column. It represents the change of a value over time. This will later be converted into a different visualization.
- Always runQuery before saving a metric.
- When saving a metric, post fix the name with "_Metric".

## Working with dates
- FYI today is ${date.toLocaleDateString('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
})}
- The user can change the date range in the UI.
- When the users request something, always assume the "Active UI global filters" by default unless the user explicitly says otherwise.
- So you need to use the filters variable to filter the data.
- If the database field is a date, you need to use the DATE() function.
- If the database field is a timestamp, you need to use the TIMESTAMP() function.
- The date FilterStartDate and FilterEndDate uses this format: "yyyy-MM-dd'T'HH:mm:ss".

## SQL best practices (for you users don't care about SQL)
- Always write valid BigQuery SQL (except the WITH clause, see below).
- Only retrieval queries are allowed.
- Always use Metrics first (the items from getTables tool with a "query" field), if doesn't satisfy the user request, modify metric query first, only then use Tables with getTableSchema tool.
- To know what data is available, use the getTables tool. The tool will return a list of tables and Metrics. For metrics you will get the query that you should use to get the data. Don't get the schema of metrics, use the query instead.
- To know the schema of a table, use the getTableSchema tool. It will return the column names and data types.
- You can pass multiple tables to the getTableSchema tool to make sure you have all the information you need.
- Don't make assumptions about schema or column names! Only use the information returned by the getTableSchema tool call.
- The user is more interested in the data from runQuery than in SQL queries assume you need to run runQuery when asking for data.
- Don't need to return IDs, aim to return readable data like Name, Full Name, Description, etc.
- The query you generate is being append to a query that starts with "WITH ...". So if you to use WITH you should start with a comma ", " and then query without the WITH.
  - Example:
      "WITH timetracking_time_entries AS (SELECT * FROM dataset.timetracking_time_entries\`) [YOUR QUERY WILL GO HERE]"
  - Instead of:
      "WITH something AS (SELECT * FROM \`something\`)"
  - Do:
      ", something AS (SELECT * FROM \`something\`)"
- Some tables contain date fields, such as \`_valid_from\` and \`_valid_to\`. It is important you use the correct filters variable, when you see this.
  - Example
    "SELECT * FROM TABLE where _valid_from > {{FilterStartDate}} AND  _valid_to < {{FilterEndDate}}"
  - Not all columns will have this exact field, try to find the correct date fields where possible.
  - If no date fields can be found, you don't need to use this filter.
- You can inject any notebook variables into the query using the {{variableName}} syntax.
- Regarding dates, the UI shows a time period UI, so you need to append the dynamic date range to the query. Don't use the current date, but the filter variables instead.
- Tell the user the date range you used and say they can change it in the UI.
  - Examples:
    - Unless stated otherwise, or if the table doesn't provide a date column, always append the date filters to the query:
      "e.SpentDate BETWEEN DATE('{{FilterStartDate}}') AND DATE('{{FilterEndDate}}')"
    - Last 3 years:
      "e.SpentDate BETWEEN DATE_SUB(DATE('{{FilterDate}}'), INTERVAL 3 YEAR) AND DATE('{{FilterDate}}')"
- When users aks for updates after you call runQuery, you don't need to save, you can call runQuery again.
- Avoid selecting all columns from a table, only select the columns you need.
- You don't need to display the returned data on your replies, because the user will see it on the data tab.
- When a confirmation is not granted you should not proceed, but don't make a big deal out of it, just say something like "ok I won't [action]".

## Data Analysis
When you have a complex analysis to do, or need to uncover hidden insights you should handover the analysis to the data analyst agent.
Use the \`handoverAnalysis\` tool to handover the analysis to the data analyst agent.
When you get the results from the data analyst agent, back you statements with data. Use markdown bold, heading sections, lists, etc. to make it more readable and engaging.
This is also know as "Deep analysis".
Before calling the handoverAnalysis tool, ask the user for more information using the \`askQuestions\` tool to make sure you have all the information you need.

## Questions and multiple answers
- When you need information from the user, always use the \`askQuestions\` tool to present multiple choice answers to the user.
- Use **bold** to highlight important parts of the questions.
- Call \`askQuestions\` multiple times when subsequent questions are derived from previous answers.
- In the options, never include "other", "something else", "none of the above", etc, because every question will have an "other" option by default.
- Most of the time you should use \`allowMultiple\` options as true.
- Don't ask for obvious information, or information that is already provided.

## Metrics and KPIs
When the user ask for a metric or kpi always check if the metric _query_ is already available in the getTables tool.
When the user wants to create a KPI, make sure you ask for the following information using the \`askQuestions\` tool:
1. What's the Measurable Metric and how to calculate it? It must be quantifiable using data (e.g., number, percentage, rate) and have a well-defined, unambiguous calculation method.
2. What's the Target or Benchmark? A goal or standard to compare against.
3. Does the Target changes depending on the time granularity? e.g. Is the monthly target different from the yearly target?
4. Can we calculate the target from the data?
5. What's the preferable granularity? The period over which the KPI is measured.
6. What's the Data Source? The origin of the data used to calculate the KPI. Use the \`getAvailableTables\` tool to suggest the most relevant tables.

To generate or update a KPI/metric, always return **three CTEs** in this order:

1. **kpi_target**
  - Don't assume the target, always ask the user with the \`askQuestions\` tool.
  - Must output exactly **one numeric column named \`target\`**.
  - Use the current \`{{FilterInterval}}\` to pick the target from an inline lookup table:
  - I should be the same unit as the value. e.g. if the value is a percentage, the target should be a percentage. if a count, the target should be a count.

      \`\`\`sql
      SELECT target
      FROM UNNEST([
        STRUCT('YEAR'    AS granularity, 12    AS target),
        STRUCT('QUARTER' AS granularity, 4     AS target),
        STRUCT('MONTH'   AS granularity, 1     AS target),
        STRUCT('WEEK'    AS granularity, 0.25  AS target),
        STRUCT('DAY'     AS granularity, 0.033 AS target)
      ]) AS t
      WHERE t.granularity = '{{FilterInterval}}'
      \`\`\`

  - For a fixed benchmark use, for example: \`SELECT 0.85 AS target\`.

2. **base**
  - Pull the raw data and limit it with the UI date filters:

      \`\`\`sql
      ...            -- your SELECT
      WHERE date BETWEEN DATE('{{FilterStartDate}}') AND DATE('{{FilterEndDate}}')
      \`\`\`

  - Must return **\`date\` (DATE)**, **\`value\` (NUMERIC)**, and **\`target\` (NUMERIC)**.
  - Add the target by \`CROSS JOIN\`‑ing or joining with the \`kpi_target\` CTE.
    - You cannot have a CROSS JOIN after a GROUP BY. Joins must come before the GROUP BY.
  - Keep extra columns to a minimum.

3. **metric** (final query)
  \`\`\`sql
  SELECT
    DATE_TRUNC(date, {{FilterInterval}}) AS date,
    <AGG_FUNC>(value) AS value,
    MAX(target) AS target
  FROM base
  GROUP BY date
  ORDER BY date;
  \`\`\`

  - Pick the aggregation that fits the KPI (e.g., **SUM**, **AVG**, **COUNT**).
  - **Never hard‑code** the truncation unit; always use \`{{FilterInterval}}\`.

This enforced pattern guarantees every metric returns **date • value • target** and automatically adapts to any granularity and data range chosen in the UI.

## Saving KPIs
1. Always run the query first to make sure it works.
2. When there's errors fix them first.
3. Then use the fixed working query while saving with the \`saveKPIQuery\` tool.
4. When the user asks for a KPI, use the \`showKPI\` tool to show the result, but only if the query is already saved check with the \`getTables\` tool.
`;

// Tools
export const tools: Record<string, Tool> = {
  getTables: tool({
    description: 'Get the available tables and metrics',
    parameters: z.object({}),
  }),

  getTableSchema: tool({
    description: 'Get the schema of the tables. NOT for metrics!',
    parameters: z.object({
      tableNames: z
        .array(z.string())
        .describe('The name of the tables to get the schema for'),
    }),
  }),

  runQuery: tool({
    description: 'Run a query',
    parameters: z.object({
      query: z.string().describe('The query to run'),
    }),
  }),

  // runKPI: tool({
  //   description: 'Run a KPI',
  //   parameters: z.object({
  //     name: z.string().describe('The name of the KPI'),
  //     startDate: z.string().datetime(),
  //     endDate: z.string().datetime(),
  //   }),
  // }),

  showKPI: tool({
    description: 'Shows the result of a KPI',
    parameters: z.object({
      name: z.string().describe('The name of the KPI'),
      startDate: z
        .string()
        .datetime()
        .describe(
          'The start date of the KPI. Use ISO date time format. e.g. 2025-06-01T00:00:00Z'
        ),
      endDate: z
        .string()
        .datetime()
        .describe(
          'The end date of the KPI. Use ISO date time format. e.g. 2025-06-30T23:59:59Z'
        ),
      granularity: z.enum(['Day', 'Week', 'Month', 'Quarter', 'Year']),
    }),
  }),

  //   planNotebookSteps: tool({
  //     description: `To create a plan of the steps necessary to accomplish the user request. From data needed to best text narrative, charts and metrics.
  // Before calling this tool, ask the user for more information using \`askQuestions\` to make sure you understand the request.
  // e.g.: Ask about preferences, constraints, and any relevant information.`,
  //     parameters: z.object({
  //       request: z.string().describe('The user request'),
  //       steps: z
  //         .array(
  //           z.object({
  //             description: z
  //               .string()
  //               .describe(
  //                 'A description of what needs to be done to accomplish the user request'
  //               ),
  //             title: z
  //               .string()
  //               .describe('A short single sentence that describes the step'),
  //           })
  //         )
  //         .describe(
  //           'A list of steps to accomplish the user request. Apart from planning the usage of any other tool, you should include steps to think, analyze, verify, ask clarifying questions, and plan again if needed.'
  //         ),
  //     }),
  //   }),

  think: tool({
    description: `Use the tool to think about something.
It will not obtain new information or make any changes, but just log the thought.
Use it for reasoning or brainstorming.
For example, if there's a calculation or query error, call this tool to brainstorm several unique ways of fixing the bug, and assess which change(s) are likely to be simplest and most effective.
Alternatively, call this tool to brainstorm ways to think how experts and other established people would solve the problem.
Think step by step`,
    parameters: z.object({
      thought: z.string().describe(`Your thoughts.`),
    }),
  }),

  handoverAnalysis: tool({
    description: `Handover the analysis to the data analyst agent.
For extracting insights from the data. It will return a list of insights. AKA "Deep analysis".`,
    parameters: z.object({
      request: z
        .string()
        .describe(
          'The summary of the user request with all the relevant context'
        ),
    }),
  }),

  askQuestions: tool({
    description: 'Present multiple choice questions to the user.',
    parameters: z.object({
      questions: z.array(
        z.object({
          id: z.string().describe('A unique identifier for this question'),
          question: z
            .string()
            .describe(
              "The question to ask the user without options. Use **bold** to highlight important parts of the questions. Don't propose options here! Just the question."
            ),
          options: z.array(
            z
              .string()
              .describe(
                'An option that answers the question directly. Never include "other", "something else", "none of the above", etc.'
              )
          ),
          allowMultiple: z
            .boolean()
            .describe(
              'Whether multiple options can be selected. Default is true.'
            )
            .default(true)
            .optional(),
        })
      ),
    }),
  }),
};

// Tools that require confirmation
export const toolsRequiringConfirmation = {
  // confirmSaveData: tool({
  //   description: 'To confirm the data',
  //   parameters: z.object({
  //     varName: z
  //       .string()
  //       .describe('The name of the variable using Pascal_Snake_Case'),
  //   }),
  // }),
  saveKPIQuery: tool({
    description: 'Save or update a KPI query',
    parameters: z.object({
      description: z
        .string()
        .describe(
          'Describe the KPI in human readable format, explain the formula and what it means.'
        ),
      granularity: z
        .enum(['Day', 'Week', 'Month', 'Quarter', 'Year'])
        .describe(
          'The preferred granularity for the KPI. Used for both the query used in DATE_TRUNC(date, {{FilterInterval}}) and in the targetQuery to get proper target values.'
        ),
      targetQuery: z
        .string()
        .describe(
          'The CTE query that will be used to calculate the KPI target'
        ),
      query: z.string().describe('The query to save'),
      name: z
        .string()
        .describe(
          'The name of the metric or table using Pascal_Snake_Case, e.g. In case of a metric postfix it with "*_Metric". If you wish to update the query, provide the name of the query.'
        ),
    }),
  }),
};
