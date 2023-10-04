import { Document } from '@decipad/editor-types';
import { getOpenAI } from '../utils/openAi';
import { ChatCompletionMessage } from 'openai/resources/chat';
import { getDefined } from '@decipad/utils';
import { createComputationalSummary } from '../utils/createComputationalSummary';
import { debug } from '../debug';
import { getCode } from '../utils/getCode';

const fineTunedModelForDecilangCode =
  'ft:gpt-3.5-turbo-0613:team-n1n-co::84Sx5nlJ';

export interface CodeAssistantOptions {
  summary?: string;
  notebook?: Document;
  prompt: string;
  _messages?: ChatCompletionMessage[];
  attempt?: number;
}

const maxAttempts = 3;

export const codeAssistant = async (
  props: CodeAssistantOptions
): Promise<string | undefined> => {
  debug('codeAssistant', JSON.stringify(props, null, '\t'));
  const { summary: _summary, notebook, prompt, _messages, attempt = 1 } = props;
  if (attempt === maxAttempts) {
    return undefined;
  }
  const summary =
    _summary != null
      ? _summary
      : createComputationalSummary(
          getDefined(notebook, 'need a notebook to generate a summary')
        );

  debug('summary:', summary);

  const summaryText =
    summary &&
    `This is a summary of the code elements in the notebook you can use:

  SUMMARY:"""
  ${summary}
  """`;

  const messages = _messages || [
    {
      role: 'system',
      content: `Decipad is a notebook product that allows users to perform calculations and low-code elements.
You are a helpful bot that generates Decipad language code.

${summaryText}

Only one line of code.
Wrap the code in \`\`\`deci
<code here>
\`\`\`
No comments`,
    },
    {
      role: 'user',
      content: `Get me the Decipad code I will need to insert in my notebook to ${prompt}

Just the code, no comments.`,
    },
  ];
  debug('messages:', JSON.stringify(messages, null, '\t'));
  const completion = await getOpenAI().chat.completions.create({
    model: fineTunedModelForDecilangCode,
    messages,
  });

  const assistantMessage = completion.choices[0].message;
  const { content } = assistantMessage;
  if (content) {
    try {
      return getCode(content);
    } catch (err) {
      messages.push(assistantMessage);
      messages.push({
        role: 'user',
        content: `${(err as Error).message}.
Please regenerate the Decipad code that ${prompt} with this error fixed, no comments, no quotes`,
      });
      return codeAssistant({
        ...props,
        _messages: messages,
        attempt: attempt + 1,
      });
    }
  }
  return undefined;
};
