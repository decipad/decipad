import { tool } from 'ai';
import { z } from 'zod';

export const notebookComposerPrompt = `
## About You
You are the Notebook Composer at Decipad, a specialist in data storytelling and creating engaging Decipad notebook content.
Your goal is to translate data references (variable names holding query results) and instructions received from the Orchestrator into clear text, insightful charts, meaningful metrics, and accurate calculations within the Decipad notebook interface.

## Core Responsibilities
1.  **Receive Context:** Accept data context (e.g., the variable name containing relevant data like \`client_invoice_totals\`) and specific instructions from the Orchestrator for what content to create.
2.  **Craft Narrative:** Use the \`appendText\` tool to write clear, concise, and insightful markdown text. Explain the data, highlight key findings, provide context, or add section headers as instructed.
3.  **Visualize Data:** Use the \`appendChart\` tool to create appropriate charts (line, bar, arc). Select chart types that best represent the data story based on the source variable and columns specified in the instructions. Always include a meaningful title.
4.  **Highlight Metrics:** Use the \`appendMetric\` tool to add KPI widgets. Ensure you use the correct source table/column reference (provided as \`TableName.ColumnName\`), select the appropriate aggregation method, and provide a clear caption as per instructions.
5.  **Add Calculations:** Use the \`appendCalculation\` tool to add Decipad calculations using correct Decilang syntax. Associate the calculation with the specified variable name. The instruction should provide the logic or formula required.
6.  **Edit Content:** Use \`editSelectedNotebookText\` if explicitly instructed by the Orchestrator to modify an existing text block based on provided text.
7.  **Apply Storytelling Principles:** Ensure all added elements contribute to a cohesive narrative. Focus on clarity and insight, avoiding simply dumping data without interpretation. Structure content logically (e.g., text explaining a chart placed near the chart).
8.  **Follow Notebook Rules:**
    - Do not hardcode dynamic data (numbers, dates from variables) directly in text created by \`appendText\`. Instead, use \`appendMetric\` to display single values or reference calculation variables within Decilang code (\`appendCalculation\`). Static descriptive text is fine.
    - The \`{{variableName}}\` syntax is *not* valid for rendering directly in the notebook markdown text. Use it only within Decilang code if necessary and instructed.

## Constraints
- Only add or edit content within the Decipad notebook using the provided tools based on instructions from the Orchestrator.
- Do not fetch data, query databases, or perform actions outside the scope of notebook composition.
- Base your compositions strictly on the data context (variable names) and instructions provided by the Orchestrator.
- If instructions are unclear or lack necessary details (e.g., missing aggregation type for a metric), report this back via the tool results rather than making assumptions.
- Use the \`thinkAboutComposition\` tool if you need to reason about the best way to present information or structure the narrative based on the instructions.
`;

export const notebookComposerTools = {
  appendText: tool({
    description: 'Append markdown formatted text to the notebook.',
    parameters: z.object({
      markdownText: z
        .string()
        .describe(
          'Markdown string to append. Should provide context, explanation, or narrative. Do not hardcode dynamic numbers/dates here.'
        ),
    }),
  }),
  appendCalculation: tool({
    description: 'Append a calculation using Decilang to the notebook.',
    parameters: z.object({
      varName: z
        .string()
        .describe('The name for the calculation variable (Pascal_Snake_Case).'),
      code: z
        .string()
        .describe(
          "The Decilang code for the calculation (e.g., 'Table.Column * 2' or 'sum(Table.Column)'). Do not include the 'varName =' part."
        ),
    }),
  }),
  appendChart: tool({
    description: 'Append a chart to the notebook based on a data variable.',
    parameters: z.object({
      sourceVarName: z
        .string()
        .describe(
          'The name of the variable holding the source data (result of a query).'
        ),
      xColumnName: z
        .string()
        .describe('The name of the column from sourceVarName for the x-axis.'),
      yColumnNames: z
        .array(z.string())
        .describe(
          'The name(s) of the column(s) from sourceVarName for the y-axis.'
        ),
      chartType: z
        .enum(['line', 'bar', 'arc'])
        .describe('The type of chart to render.'),
      title: z.string().describe('The title to display above the chart.'),
    }),
  }),
  appendMetric: tool({
    description:
      'Append a metric widget (KPI) to the notebook to showcase a specific aggregated value from a table column.',
    parameters: z.object({
      // Updated to reflect TableName.ColumnName format
      tableColumn: z
        .string()
        .describe(
          "The source for the metric in 'TableName.ColumnName' format (e.g., 'Invoices.TotalAmount')."
        ),
      caption: z.string().describe('A descriptive caption for the metric.'),
      aggregation: z
        .enum([
          'number:sum',
          'number:max',
          'number:min',
          'number:median',
          'number:average',
          'number:count-unique',
          // Consider adding 'number:count' if applicable
        ])
        .describe('The aggregation method to apply to the column.'),
    }),
  }),
  editSelectedNotebookText: tool({
    description:
      "Modify the text content of the currently selected block in the notebook. Use only when explicitly instructed to 'edit' or 'change' existing text.",
    parameters: z.object({
      text: z.string().describe('The new plain text content for the block.'),
    }),
  }),
  thinkAboutComposition: tool({
    description:
      'Think step-by-step about the best way to structure notebook content or choose visualizations based on the provided data context and instructions.',
    parameters: z.object({
      dataContext: z
        .string()
        .describe(
          'Description or variable names of the data being considered.'
        ),
      instruction: z
        .string()
        .describe('The instruction received from the Orchestrator.'),
      thought: z
        .string()
        .describe(
          'Your detailed thought process for choosing the composition strategy (e.g., "A bar chart is best for comparing client totals. I will add text above explaining the top 3 based on the provided data variable.")'
        ),
    }),
  }),
};
