import { ChatOpenAI } from 'langchain/chat_models/openai';
import { HumanMessage, SystemMessage } from 'langchain/schema';
import { thirdParty } from '../../backend-config/src';
import tables from '../../tables/src';
import type { PadRecord } from '@decipad/backendtypes';
import { searchStore } from './searchStore';
import { debug } from './debug';
import { createVectorEmbeddings } from './createVectorEmbedding';
import { indexNames } from './config';

export const searchNotebooks = async (prompt: string): Promise<PadRecord[]> => {
  debug('searchNotebooks: with prompt "%s"', prompt);
  const chat = new ChatOpenAI({
    openAIApiKey: thirdParty().openai.apiKey,
    temperature: 0.2,
    modelName: 'gpt-3.5-turbo-16k',
  });

  const result = await chat.predictMessages([
    new SystemMessage(
      'You use your judgement to create a sensible set of paragraphs (maximum 10 short paragraphs) describing the model and calculations necessary to fulfill the user prompt.'
    ),
    new HumanMessage(prompt),
  ]);

  const { content: searchTerms } = result;
  debug('searchNotebooks: expanded prompt to "%s"', searchTerms);

  const vectorEmbeddings = await createVectorEmbeddings(searchTerms);

  const searchClient = await searchStore();

  const searchResults = searchClient.search({
    index: indexNames.notebookTemplates,
    body: {
      query: {
        script_score: {
          query: {
            match_all: {},
          },
          script: {
            source:
              "l2Similarity(params.embeddings_vector, doc['embeddings_vector'])",
            params: {
              embeddings_vector: vectorEmbeddings,
            },
          },
        },
      },
    },
  });

  debug('searchNotebooks: search results "%j"', searchResults);

  const notebookIds = (await searchResults).body.map(
    (searchResult) => searchResult.metadata.id
  );

  const data = await tables();
  return data.pads.batchGet(notebookIds);
};
