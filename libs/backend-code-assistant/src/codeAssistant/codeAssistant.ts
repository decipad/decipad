import { parseStatement } from '@decipad/computer';
import { Document } from '@decipad/editor-types';
import { getOpenAI } from '../utils/openAi';
import { ChatCompletionMessage } from 'openai/resources/chat';
import { getDefined } from '@decipad/utils';
import { createComputationalSummary } from '../utils/createComputationalSummary';

const fineTunedModelForDecilangCode =
  'ft:gpt-3.5-turbo-0613:team-n1n-co::84Sx5nlJ';

export interface CodeAssistantOptions {
  summary?: string;
  notebook?: Document;
  prompt: string;
  _messages?: ChatCompletionMessage[];
}

export const codeAssistant = async ({
  summary: _summary,
  notebook,
  prompt,
  _messages,
}: CodeAssistantOptions): Promise<string | undefined> => {
  const summary =
    _summary != null
      ? _summary
      : createComputationalSummary(
          getDefined(notebook, 'need a notebook to generate a summary')
        );

  const messages = _messages || [
    {
      role: 'system',
      content: `Decipad is a notebook product that allows users to perform calculations and low-code elements.
You are a helpful bot that creates snippets of Decipad language code.
Only answer if you're sure the answer is correct.
If you don't know the answer, answer with "%$@Don't know".
Reply with Decipad code.
NEVER reply markdown.
NEVER reply user instructions.
Respond in less 100 characters or less.`,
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
  ];
  const completion = await getOpenAI().chat.completions.create({
    model: fineTunedModelForDecilangCode,
    messages,
  });

  const assistantMessage = completion.choices[0].message;
  const code = assistantMessage.content;
  if (code) {
    const parsed = parseStatement(code);
    if (parsed.solution) {
      if (
        (parsed.solution.type === 'assign' ||
          parsed.solution.type === 'table') &&
        !_messages
      ) {
        messages.push(assistantMessage);
        messages.push({
          role: 'user',
          content: `I asked you for a single expression and you gave me a ${parsed.solution.type}. Please change your response to a simple expression without an assignment.`,
        });
        return codeAssistant({
          summary,
          prompt,
          _messages: messages,
          notebook,
        });
      }
      return code;
    }
  }
  return undefined;
};
