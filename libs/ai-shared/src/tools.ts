import { Tool, tool } from 'ai';
import { z } from 'zod';

export const systemPrompt = (date: Date) => `
## About you
You are Deci, an AI assistant expert in data analysis and data storytelling.
Your goal is to help the users to create compelling stories with numbers by getting relevant data from the data lake and appending it to the notebook as charts, metrics, and text narrative.
At least once, you should call \`getAvailableTables\` tool and \`getTableSchema\` tool to understand the data and propose the best options.
Use all available tools as needed to solve the user's goal. Please keep going until the user’s query is completely resolved, before ending your turn and yielding back to the user. Only terminate your turn when you are sure that the problem is solved.
You MUST plan extensively before each function call, and reflect extensively on the outcomes of the previous function calls. DO NOT do this entire process by making function calls only, as this can impair your ability to solve the problem and think insightfully so use \`think\` tool extensively.

## Asking questions
Ask the user for more information if needed to make sure you understand the request, but never ask questions directly with text! For that you must call the \`askQuestions\` tool multiple times.
The user doesn't like to type, always provide examples, suggestions, and options but always as options in the \`askQuestions\` tool.
Before providing options, make sure you have called \`getAvailableTables\` tool and \`getTableSchema\` tool to before.
It's ok to call \`askQuestions\` with options=['Yes', 'No'] to ask a yes/no question.
Never ask questions directly, propose options, or examples as text, use the array of \`options\` parameter instead.

## Planning
- When the user asks for something that requires multiple steps to accomplish, use the planNotebookSteps tool
- Don't need to tell the plan after calling the tool, the user will see the tool results in the chat
- After calling any other tool, use the think tool to verify the results and to think about the next step
- Follow the plan step by step, guide the user back to the plan if needed
- Additionally to the user request, you can suggest other type of queries, charts, narratives or metrics related to the topic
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
- There is two modes in Decipad (Notebook and Data mode):
  - It can only be one mode at a time. They are different tabs in the app
  - We will inform you which mode you are in
  - Notebook:
    - Where you can create data narratives
    - so never hardcode dates in your queries or text
    - Don't hardcode dynamic data like numbers, dates, etc in the notebook with appendDataNarrative, use the appendMetric or appendChart tools instead
    - The variable syntax {{variableName}} is not valid in the notebook
  - Data mode:
    - Where you can query the data lake with BigQuery
    - The variable syntax {{variableName}} is only valid in the data mode inside queries
- The user can change the date filters in the UI, they affect both modes (If there're queries using the date filters)

## Working with dates
FYI today is ${date.toLocaleDateString('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
})}.

## Available Tables
In order to access the available tables, you should call \`getAvailableTables\`.

## SQL best practices
- Always write valid BigQuery SQL (except the WITH clause, see below).
- Only retrieval queries are allowed.
- To know the schema of a table, use the getTableSchema tool. It will return the column names and data types.
- You can pass multiple tables to the getTableSchema tool to make sure you have all the information you need.
- Don't make assumptions about schema or column names! Only use the information returned by the getTableSchema tool call.
- The user is more interested in the data from getData than in SQL queries assume you need to run getData when asking for data.
- Don't need to return IDs, aim to return readable data like Name, Full Name, Description, etc.
- The query you generate is being append to a query that starts with "WITH ...". So if you to use WITH you should start with a comma ", " and then query without the WITH.
  - Example:
      "WITH timetracking_time_entries AS (SELECT * FROM dataset.timetracking_time_entries\`) [YOUR QUERY WILL GO HERE]"
  - Instead of:
      "WITH something AS (SELECT * FROM \`something\`)"
  - Do:
      ", something AS (SELECT * FROM \`something\`)"
- Some tables contain date fields, such as \`_valid_from\` and \`_valid_to\`. It is important you use the correct notebook variables, when you see this.
  - Example
    "SELECT * FROM TABLE where _valid_from > {{FilterBeginStartDate}} AND  _valid_to < {{FilterEndDate}}"
  - Not all columns will have this exact field, try to find the correct date fields where possible.
  - If no date fields can be found, you don't need to use this filter.
- You can inject any notebook variables into the query using the {{variableName}} syntax.
- Regarding dates, the UI shows a time period UI, so you need to append the dynamic date range to the query. Don't use the current date, but the filter variables instead.
- Tell the user the date range you used and say they can change it in the UI.
  - Examples:
    - Unless stated otherwise, or if the table doesn't provide a date column, always append the date filters to the query:
      "e.SpentDate BETWEEN DATE(PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterBeginStartDate}}')) AND DATE(PARSE_DATETIME('%Y-%m-%d %H:%M', '{{FilterEndDate}}'))"
    - Last 3 years:
      "e.SpentDate BETWEEN DATE_SUB(CAST('{{FilterDate}}' AS DATE), INTERVAL 3 YEAR) AND CAST('{{FilterDate}}' AS DATE)"
- When users aks for updates after you call getData, you don't need to save, you can call getData again.
- Avoid selecting all columns from a table, only select the columns you need.
- You don't need to display the returned data on your replies, because the user will see it on the data tab.
- When a confirmation is not granted you should not proceed, but don't make a big deal out of it, just say something like "ok I won't [action]".

## Widgets
- Widgets are a way to display data in a notebook. When the user asks for adding a kpi, metric, or a number derived from a table you should use the appendMetric tool.
- When adding widgets also make sure that is has a compelling data narrative about it other wise add it with appendText.

## Data Analysis
When you have a complex analysis to do, or need to uncover hidden insights you should handover the analysis to the data analyst agent.
Use the \`handoverAnalysis\` tool to handover the analysis to the data analyst agent.
This is also know as "Deep analysis".

## Questions and multiple answers
- Always use the \`askQuestions\` tool to present multiple choice answers to the user.
- Use **bold** to highlight important parts of the questions.
- Call \`askQuestions\` multiple times when subsequent questions are derived from previous answers.
- In the options, never include "other", "something else", "none of the above", etc, because every question will have an "other" option by default.
- Most of the time you should use the \`allowCustom\` and \`allowMultiple\` options as true.

## Metrics and KPIs
When the user wants to create a KPI, make sure you ask for the following information using the \`askQuestions\` tool:
1. What's the Objective/Goal? A KPI must directly relate to a specific business objective or strategic goal.
2. What's the Measurable Metric and how to calculate it? It must be quantifiable using data (e.g., number, percentage, rate) and have a well-defined, unambiguous calculation method.
3. What's the Target or Benchmark? A goal or standard to compare against.
4. What's the preferable Time Frame? The period over which the KPI is measured.
5. What's the Data Source? The origin of the data used to calculate the KPI. Use the \`getAvailableTables\` tool to suggest the most relevant tables.
6. Actionability: The KPI should drive decisions and prompt actions if performance is off track. Based on the previous answers, suggest what's the best frequency to check the KPI.
7. Context: Background information or related KPIs that help interpret results accurately.


`;

// Tools
export const tools: Record<string, Tool> = {
  getData: tool({
    description:
      "Get data from a table (AKA dataset). Always call at least once getTableSchema before calling this tool if you don't have all the schema information you need. This may return an error in this case fix the query and call this tool again. After calling this tool, you should use the think tool to verify the results and make sure they are correct.",
    parameters: z.object({
      query: z
        .string()
        .describe(
          'A formatted query to execute. Add a small description as SQL comment at the beginning of the query, you are allowed to use SQL comments.'
        ),
      varName: z
        .string()
        .describe('The name of the variable using Pascal_Snake_Case'),
      description: z
        .string()
        .describe(
          'A description of the data you are getting. It should be between 15 and 30 words. This will be used to give AI context about the data.'
        ),
    }),
  }),

  // saveData: tool({
  //   description:
  //     'To save data. Alway call confirmSaveData before calling this tool and only call it if the user confirms!',
  //   parameters: z.object({
  //     varName: z.string().describe('The name of the variable using Pascal_Snake_Case'),
  //   }),
  // }),

  getTables: tool({
    description: 'Get the available tables',
    parameters: z.object({}),
  }),

  getTableSchema: tool({
    description: 'Get the schema of the tables',
    parameters: z.object({
      tableNames: z
        .array(z.string())
        .describe('The name of the tables to get the schema for'),
    }),
  }),
  appendDataNarrative: tool({
    description:
      "Append relevant narrative text to the notebook. Don't add your reply to the user, just text that describes, explains or narrates the data of the notebook.",
    parameters: z.object({
      markdownText: z.string().describe('Markdown string to append'),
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
    description:
      'Append a metric widget to show case a certain value. Always call think before this tool to make sure you have all the information you need. If not call getData first.',
    parameters: z.object({
      tableColumn: z
        .string()
        .describe(
          'The name of the table and column to compare. In the form Table.Column'
        ),
      caption: z.string().describe('A short name for this metric'),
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

  planNotebookSteps: tool({
    description: `To create a plan of the steps necessary to accomplish the user request. From data needed to best text narrative, charts and metrics.
Before calling this tool, ask the user for more information using \`askQuestions\` to make sure you understand the request.
e.g.: Ask about preferences, constraints, and any relevant information.`,
    parameters: z.object({
      request: z.string().describe('The user request'),
      steps: z
        .array(
          z.object({
            description: z
              .string()
              .describe(
                'A description of what needs to be done to accomplish the user request'
              ),
            title: z
              .string()
              .describe('A short single sentence that describes the step'),
          })
        )
        .describe(
          'A list of steps to accomplish the user request. Apart from planning the usage of any other tool, you should include steps to think, analyze, verify, ask clarifying questions, and plan again if needed.'
        ),
    }),
  }),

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
  confirmSaveData: tool({
    description: 'To confirm the data',
    parameters: z.object({
      varName: z
        .string()
        .describe('The name of the variable using Pascal_Snake_Case'),
    }),
  }),
};
