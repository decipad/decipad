import { ChatOpenAI } from 'langchain/chat_models/openai';
import { HumanMessage, SystemMessage } from 'langchain/schema';
import type { PadRecord } from '@decipad/backendtypes';
import tables from '../../tables/src';
import { searchStore } from './searchStore';
import { debug } from './debug';
import { createVectorEmbeddings } from './createVectorEmbedding';
import { indexNames } from './config';
import { thirdParty } from '@decipad/backend-config';

const expandSearch = async (search: string): Promise<string> => {
  debug('searchNotebooks: expandSearch "%s"', search);
  const chat = new ChatOpenAI({
    openAIApiKey: thirdParty().openai.apiKey,
    temperature: 0.2,
    modelName: 'gpt-3.5-turbo-16k',
  });

  const result = await chat.predictMessages([
    new SystemMessage(
      'You use your judgement to create a sensible set of paragraphs (maximum 10 short paragraphs) describing the model and calculations necessary to fulfill the user prompt.'
    ),
    new HumanMessage(search),
  ]);

  return result.content;
};

export const searchNotebooks = async (prompt: string): Promise<PadRecord[]> => {
  debug('searchNotebooks: with prompt "%s"', prompt);

  const searchTerms = await expandSearch(prompt);
  debug('searchNotebooks: expanded prompt to "%s"', searchTerms);

  const vectorEmbeddings = await createVectorEmbeddings(searchTerms);

  const searchClient = await searchStore();

  const searchResults = await searchClient.search({
    index: indexNames.notebookTemplates,
    body: {
      size: 10,
      query: {
        knn: {
          embeddings_vector: {
            vector: vectorEmbeddings,
            k: 10000,
          },
        },
      },
    },
  });

  debug('searchNotebooks: search results "%j"', searchResults.body.hits);

  const notebookIds = searchResults.body.hits.hits.map(
    (hit) => hit.metadata.id
  );

  const data = await tables();
  return data.pads.batchGet(notebookIds);
};
