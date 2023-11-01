import { RootDocument } from '@decipad/editor-types';
import { getOpenAI } from '../utils/openAi';
import { ChatCompletionMessage } from 'openai/resources/chat';
import { getDefined } from '@decipad/utils';
import { createComputationalSummary } from '../utils/createComputationalSummary';
import { debug } from '../debug';
import { getCode } from '../utils/getCode';
import { getLanguageDocSnippets } from '../utils/getLanguageDocSnippets';
import { instructions, intro } from './texts';
import { validateCode } from './validateCode';
import { SplitCodeResult, splitCode } from './splitCode';

const fineTunedModelForDecilangCode =
  'ft:gpt-3.5-turbo-0613:team-n1n-co::86fVKLap';

export interface CodeAssistantOptions {
  summary?: string;
  notebook?: RootDocument;
  prompt: string;
  _messages?: ChatCompletionMessage[];
  attempt?: number;
  previousAttemptResult?: SplitCodeResult | undefined;
}

const maxLanguageDocSnippetCount = 2;
const maxAttempts = 4;

export const codeAssistant = async (
  props: CodeAssistantOptions
): Promise<SplitCodeResult | undefined> => {
  debug('codeAssistant', JSON.stringify(props, null, '\t'));
  let code = props.previousAttemptResult;
  const { summary: _summary, notebook, prompt, _messages, attempt = 1 } = props;
  if (attempt === maxAttempts) {
    return code;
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

  const snippets = await getLanguageDocSnippets(
    `${summary}
${prompt}`,
    maxLanguageDocSnippetCount
  );

  const snippetsText =
    snippets.length > 0
      ? `Relevant Decipad language doc snippets:

${snippets.map((snippet) => `Docs:"""\n${snippet}\n"""\n`).join('\n')}
`
      : '';

  debug('language docs snippets:', snippetsText);

  const messages = _messages || [
    {
      role: 'system',
      content: `${intro}

${snippetsText}

${summaryText}

${instructions}`,
    },
    {
      role: 'user',
      content: `I want a Decipad language code snippet for my notebook that will allow me to ${prompt}.

No comments.`,
    },
  ];
  debug('messages:', JSON.stringify(messages, null, '\t'));
  const completion = await getOpenAI().chat.completions.create({
    model: fineTunedModelForDecilangCode,
    messages,
    temperature: 0,
  });

  const assistantMessage = completion.choices[0].message;
  const { content } = assistantMessage;
  debug('reply:', content);
  if (content) {
    try {
      const codeString = getCode(content);
      debug(`getCode returned codeStringcode}`);
      if (codeString && props.notebook) {
        code = splitCode(codeString);
        const validation = await validateCode(codeString, props.notebook);
        if (!validation.valid) {
          throw new Error(validation.error);
        }
        return code;
      }
    } catch (err) {
      messages.push(assistantMessage);
      messages.push({
        role: 'user',
        content: `${(err as Error).message}\nPlease fix this.`,
      });
      return codeAssistant({
        ...props,
        _messages: messages,
        attempt: attempt + 1,
        previousAttemptResult: code,
      });
    }
  }
  return code;
};
