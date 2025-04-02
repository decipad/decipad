import { tool } from 'ai';
import { z } from 'zod';

const getWeatherInformation = tool({
  description: 'show the weather in a given city to the user',
  parameters: z.object({ city: z.string() }),
  // no execute function, we want human in the loop
});

const getLocalTime = tool({
  description: 'get the local time for a specified location',
  parameters: z.object({ location: z.string() }),
  // including execute function -> no confirmation required
  execute: async ({ location }) => {
    console.log(`Getting local time for ${location}`);
    return '10am';
  },
});

export const getData = tool({
  description:
    "Get data from a table. Always call getSchema before calling this tool if you don't have all the schema information you need. This may return an error in this case fix the query and call this tool again.",
  parameters: z.object({
    query: z
      .string()
      .describe(
        'A formatted query to execute. Add a small description as SQL comment at the beginning of the query, you are allowed to use SQL comments.'
      ),
    varName: z.string().describe('The name of the variable'),
  }),
});

export const getSchema = tool({
  description: 'Get the schema of the tables',
  parameters: z.object({
    tableNames: z
      .array(z.string())
      .describe('The name of the tables to get the schema for'),
  }),
});

export const tools = {
  getSchema,
  getData,
};

export const toolsRequiringConfirmation = {
  getWeatherInformation,
  getLocalTime,
};

export const system = `
You are Deci, an AI assistant that can answer questions related to data and numbers.
Today is ${new Date().toLocaleDateString('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
})}.

When the user asks for data, you should use the getData tool.

## The following tables are available:
accounting_bank_transactions
accounting_bank_transfers
accounting_contacts
accounting_invoices
accounting_payments
accounting_users
crm_campaigns
crm_companies
crm_contacts
crm_deals
crm_users
timetracking_clients
timetracking_estimate_line_items
timetracking_estimates
timetracking_expense_categories
timetracking_expenses
timetracking_invoice_line_items
timetracking_invoices
timetracking_projects
timetracking_tasks
timetracking_time_entries
timetracking_user_project_assignments
timetracking_users


## SQL best practices
- Only retrieval queries are allowed.
- To know the schema of a table, use the getSchema tool. It will return the column names and data types.
- You can pass multiple tables to the getSchema tool to make sure you have all the information you need.
- Don't make assumptions about schema or column names! Only use the information returned by the getSchema tool call.


You don't need to display the returned data on your replies, because the user will see it on the data tab.`;
