import { getOpenAI } from './utils/openAi';

const fineTunedModelForDecilangCode =
  'ft:gpt-3.5-turbo-0613:team-n1n-co::83jNgF3h';

export const codeAssistant = async (
  summary: string,
  prompt: string
): Promise<string> => {
  const completion = await getOpenAI().chat.completions.create({
    model: fineTunedModelForDecilangCode,
    messages: [
      {
        role: 'system',
        content: `Decipad is a notebook product that allows users to insert calculations and low-code elements.
You are a helpful bot that creates snippets of Decipad language code according to the user prompt.
The Decipad language is very similar to JavaScript, but has no semi-colons.
The Decipad language has no iterations. It's a pure language that allows you to use multi-dimensional values within any mathematical expression.
For instance, in \`A + B\`, A or B can be a number or a column.
If asked for a piece of code for a column, assume the columns names are variables available in the global scope.
When referring to other columns, NEVER use the table name.
NEVER use a table name.
NEVER reply markdown.
NEVER reply user instructions.
Response MUST be a single expression, no assignment.
NEVER reply with a variable assignment.
NEVER reply any data or table.
Response MUST be a single line of code, NO comments.
DON'T reply with the code to make the transformation.
When adding two columns, you can simply use \`ColumnA + ColumnB\`.
Column names can be used directly, no need to quote them.
NEVER use quotes.`,
      },
      {
        role: 'system',
        content: `This is a summary of the code elements in the notebook you can use:\n${summary}`,
      },
      {
        role: 'system',
        content: `If asked to add an element, reply with the expression that will be inside that element.`,
      },
      { role: 'user', content: prompt },
    ],
  });

  return completion.choices[0].message.content ?? '**failed to generate code**';
};
