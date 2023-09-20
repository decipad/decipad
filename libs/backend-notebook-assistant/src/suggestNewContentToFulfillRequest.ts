import { ChatOpenAI } from 'langchain/chat_models/openai';
import { HumanMessage, SystemMessage } from 'langchain/schema';
import { Document } from '@decipad/editor-types';
import { thirdParty } from '../../backend-config/src';
import { debug } from './debug';

export const suggestNewContentToFulfillRequest = async (
  content: Document,
  request: string
): Promise<Document> => {
  debug('suggestNewContentToFulfillRequest', content, request);
  const chat = new ChatOpenAI({
    openAIApiKey: thirdParty().openai.apiKey,
    temperature: 0.2,
    modelName: 'gpt-3.5-turbo-16k',
  });
  const result = await chat.predictMessages([
    new SystemMessage(
      'You are a helpful writing assistant that helps the user change a JSON document to fulfil their request. You use your judgement to create a new version of this document that fulfils the user request. Please output only a JSON document.'
    ),
    new HumanMessage(request),
  ]);

  try {
    return JSON.parse(result.content);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Error parsing chat assistant output to JSON', err);
    throw err;
  }
};
