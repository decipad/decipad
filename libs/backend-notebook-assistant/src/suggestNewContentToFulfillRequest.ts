import { LLMChain } from 'langchain/chains';
import { ChatOpenAI } from 'langchain/chat_models/openai';
import stringify from 'json-stringify-safe';
import { PromptTemplate } from 'langchain/prompts';
import { once } from 'ramda';
import { Document } from '@decipad/editor-types';
import { thirdParty } from '@decipad/backend-config';
import { debug } from './debug';
import { schema, template, instructions } from './config';
import { createComputationalSummary } from './createComputationalSummary';

const getChain = once(() => {
  const model = new ChatOpenAI({
    openAIApiKey: thirdParty().openai.apiKey,
    temperature: 0,
    // temperature: 0.1,
    // temperature: 0.2,
    modelName: 'gpt-3.5-turbo-16k',
    // presencePenalty: -2,
  });

  const prompt = PromptTemplate.fromTemplate(template);
  return new LLMChain({ llm: model, prompt });
});

export const suggestNewContentToFulfillRequest = async (
  content: Document,
  request: string
): Promise<Document> => {
  debug('suggestNewContentToFulfillRequest', content, request);
  const chain = getChain();

  const result = await chain.call({
    schema,
    instructions,
    document: stringify(content, null, '\t'),
    computationalSummary: createComputationalSummary(content),
    input: request,
  });

  debug('suggestNewContentToFulfillRequest: result:', result.text);

  try {
    return JSON.parse(result.text);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Error parsing chat assistant output to JSON', err);
    // eslint-disable-next-line no-console
    console.error('text was', result.text);
    throw err;
  }
};
