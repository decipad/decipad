/* eslint-disable no-console */
/* eslint-disable no-await-in-loop */
import { PromptTemplate } from 'langchain/prompts';
import { Document } from '@decipad/editor-types';
import { getDefined } from '@decipad/utils';
import { debug } from '../debug';
import { schema, template, instructions } from '../config';
import { createComputationalSummary } from '../utils/createComputationalSummary';
import { getOpenAI } from '../utils/openAi';
import {
  ChatCompletionCreateParamsNonStreaming,
  ChatCompletionMessage,
} from 'openai/resources/chat';
import { codeAssistant } from '../codeAssistant/codeAssistant';
import { parseExpression } from '@decipad/computer';
import stringify from 'json-stringify-safe';

export const suggestNewContentToFulfillRequest = async (
  content: Document,
  request: string
): Promise<Document> => {
  debug('suggestNewContentToFulfillRequest', content, request);
  const openAi = getOpenAI();

  const promptTemplate = PromptTemplate.fromTemplate(template);
  const computationalSummary = createComputationalSummary(content);
  const intro = (
    await promptTemplate.invoke({
      schema,
      instructions,
    })
  ).toString();

  const messages: ChatCompletionMessage[] = [
    {
      role: 'system',
      content: intro,
    },
    {
      role: 'system',
      content: `ALWAYS Reply with JSON that respects the schema, no comments.`,
    },
    {
      role: 'user',
      content: `Given this JSON document:

${stringify(content, null, ' ')}

I need a new JSON version that strictly follows the request: ${request}.`,
    },
  ];

  let maxIterations = 3;
  let done = false;
  let failedCode = false;
  let triedCode = false;
  let triedHalvingTheResponse = false;
  let reply: ChatCompletionMessage;

  const generateChatCompletion = async () => {
    const makeFunctionsAvailable = !failedCode && !triedCode;
    const createOptions: ChatCompletionCreateParamsNonStreaming = {
      messages,
      model: 'gpt-3.5-turbo-16k',
      temperature: 0,
      functions: makeFunctionsAvailable
        ? [
            {
              name: 'generate_decilang_code',
              description:
                'generate a simple text expression of Decipad language from a description. NEVER use this to generate JSON.',
              parameters: {
                type: 'object',
                properties: {
                  description: {
                    type: 'string',
                    description:
                      'The textual description of the expression you need.',
                  },
                },
                required: ['description'],
              },
            },
          ]
        : undefined,
    };
    if (makeFunctionsAvailable) {
      createOptions.function_call = 'auto';
    }
    return openAi.chat.completions.create(createOptions);
  };

  const makeFunctionCall = async () => {
    if (reply?.function_call?.name === 'generate_decilang_code') {
      triedCode = true;
      const codePrompt = JSON.parse(reply.function_call.arguments).description;
      console.log('code prompt: %j', codePrompt);
      const codeSnippet = await codeAssistant(computationalSummary, codePrompt);
      console.log('code snippet:', codeSnippet);
      const parsed = parseExpression(codeSnippet);
      if (parsed.solution) {
        messages.push(reply);
        messages.push({
          role: 'function',
          content: codeSnippet,
          name: reply.function_call.name,
        } as ChatCompletionMessage);
      } else {
        failedCode = true;
        if (reply.content) {
          done = true;
        }
        console.log('code was not valid');
      }
    } else {
      throw new Error(`unknown function ${reply?.function_call?.name}`);
    }
  };

  const generateReply = (
    originalReply?: ChatCompletionMessage
  ): Document | undefined => {
    const response = getDefined(reply?.content, 'no reply');
    debug('suggestNewContentToFulfillRequest: response:', response);

    try {
      return JSON.parse(response);
    } catch (err) {
      if (!originalReply && !triedHalvingTheResponse && reply.content) {
        const replyCopy = { ...reply };
        triedHalvingTheResponse = true;
        reply.content = reply.content?.slice(
          0,
          Math.round(reply.content.length / 2)
        );
        return generateReply(replyCopy);
      }
      done = false;
      messages.push(originalReply ?? reply);
      messages.push({
        role: 'user',
        content: `I could not parse the output as JSON. The error was "${
          (err as Error).message
        }". Please reply with valid JSON only. No comments.`,
      });
      // eslint-disable-next-line no-console
      console.error('Error parsing chat assistant output to JSON', err);
      // eslint-disable-next-line no-console
      console.error('text was', response);
    }
    return undefined;
  };

  while (!done && maxIterations > 0) {
    maxIterations -= 1;
    console.log('------------------- ITERATION', messages);
    const result = await generateChatCompletion();
    reply = result.choices[0].message;
    if (reply.function_call) {
      await makeFunctionCall();
    } else {
      done = true;
    }
    console.log('RESULT %j', reply);

    if (done) {
      const shouldReturn = generateReply();
      if (shouldReturn) {
        return shouldReturn;
      }
    }
  }

  return getDefined(generateReply(), 'could not generate reply');
};
