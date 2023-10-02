import { parseExpression } from '@decipad/computer';
import { getOpenAI } from '../utils/openAi';

const fineTunedModelForDecilangCode =
  'ft:gpt-3.5-turbo-0613:team-n1n-co::84Sx5nlJ';

export const codeAssistant = async (
  summary: string,
  prompt: string
): Promise<string | undefined> => {
  const completion = await getOpenAI().chat.completions.create({
    model: fineTunedModelForDecilangCode,
    messages: [
      {
        role: 'system',
        content: `Decipad is a notebook product that allows users to insert calculations and low-code elements.
You are a helpful bot that creates snippets of Decipad language code according to the user prompt.
Only answer if you're sure the answer is correct.
If you don't know the answer, answer with "%$@Don't know".
Reply with Decipad code.
NEVER reply markdown.
NEVER reply user instructions.
Response MUST be a single expression, no assignment.
NEVER reply with a variable assignment.
NEVER use quotes.
Respond with less than 100 characters.`,
      },
      {
        role: 'system',
        content: `This is a summary of the code elements in the notebook you can use:\n${summary}`,
      },
      {
        role: 'system',
        content: `If asked to add or change an element, reply with the expression that will be inside that element.`,
      },
      { role: 'user', content: prompt },
    ],
  });

  const code = completion.choices[0].message.content;
  if (code) {
    const parsed = parseExpression(code);
    if (parsed.solution) {
      return code;
    }
  }
  return undefined;
};
