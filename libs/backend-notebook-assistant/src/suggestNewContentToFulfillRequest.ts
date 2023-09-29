/* eslint-disable no-await-in-loop */
import stringify from 'json-stringify-safe';
import { PromptTemplate } from 'langchain/prompts';
import { Document } from '@decipad/editor-types';
import { debug } from './debug';
import { schema, template, instructions } from './config';
import { createComputationalSummary } from './createComputationalSummary';
import { getOpenAI } from './utils/openAi';
import { getDefined } from '@decipad/utils';
import { ChatCompletionMessage } from 'openai/resources/chat';
import { codeAssistant } from './codeAssistant';

export const suggestNewContentToFulfillRequest = async (
  content: Document,
  request: string
): Promise<Document> => {
  debug('suggestNewContentToFulfillRequest', content, request);
  const openAi = getOpenAI();

  const promptTemplate = PromptTemplate.fromTemplate(template);
  const computationalSummary = createComputationalSummary(content);
  const prompt = (
    await promptTemplate.invoke({
      schema,
      instructions,
      document: stringify(content, null, '\t'),
      input: request,
    })
  ).toString();

  const messages: ChatCompletionMessage[] = [
    {
      role: 'user',
      content: prompt,
    },
  ];

  let done = false;
  let reply;
  while (!done) {
    const result = await openAi.chat.completions.create({
      messages,
      model: 'gpt-3.5-turbo-16k',
      temperature: 0,
      functions: [
        {
          name: 'generate_decilang_code',
          description:
            'generate a simple expression of Decipad language from a description',
          parameters: {
            type: 'object',
            properties: {
              description: {
                type: 'string',
                description: 'The description of the expression',
              },
            },
            required: ['prompt'],
          },
        },
      ],
    });

    reply = result.choices[0].message;
    if (reply.function_call) {
      if (reply.function_call.name === 'generate_decilang_code') {
        messages.push(reply);
        const codePrompt = JSON.parse(
          reply.function_call.arguments
        ).description;
        console.log('code prompt: %j', codePrompt);
        const codeSnippet = await codeAssistant(
          computationalSummary,
          codePrompt
        );
        console.log('code snippet:', codeSnippet);
        messages.push({
          role: 'function',
          content: codeSnippet,
          name: reply.function_call.name,
        } as ChatCompletionMessage);
      } else {
        throw new Error(`unknown function ${reply.function_call.name}`);
      }
    } else {
      done = true;
    }
  }

  console.log('RESULT %j', reply);

  if (!reply) {
    throw new Error('No reply');
  }

  const response = getDefined(reply.content);
  debug('suggestNewContentToFulfillRequest: response:', response);

  try {
    return JSON.parse(response);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Error parsing chat assistant output to JSON', err);
    // eslint-disable-next-line no-console
    console.error('text was', response);
    throw err;
  }
};
