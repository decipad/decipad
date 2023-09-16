import { ChatOpenAI } from 'langchain/chat_models/openai';
import { OpenAIEmbeddings } from 'langchain/embeddings/openai';
import { HumanMessage, SystemMessage } from 'langchain/schema';
import { OpenSearchVectorStore } from 'langchain/vectorstores/opensearch';
import { thirdParty } from '../../backend-config/src';
import tables from '../../tables/src';
import type { PadRecord } from '@decipad/backendtypes';
import { searchStore } from './searchStore';
import { indexNames } from './config';
import { debug } from './debug';

export const searchNotebooks = async (prompt: string): Promise<PadRecord[]> => {
  debug('searchNotebooks: with prompt "%s"', prompt);
  const chat = new ChatOpenAI({
    openAIApiKey: thirdParty().openai.apiKey,
    temperature: 0.9,
  });

  const result = await chat.predictMessages([
    new SystemMessage(
      'You use your judgement to create a sensible set of paragraphs (maximum 10 short paragraphs) describing the model and calculations necessary to fulfill the user prompt.'
    ),
    new HumanMessage(prompt),
  ]);

  const { content: searchTerms } = result;
  debug('searchNotebooks: expanded prompt to "%s"', searchTerms);

  const embeddings = new OpenAIEmbeddings({
    openAIApiKey: thirdParty().openai.apiKey,
  });

  debug('searchNotebooks: embeddings "%s"', searchTerms);

  const searchClient = await searchStore();

  const vectorStore = new OpenSearchVectorStore(embeddings, {
    client: searchClient,
    indexName: indexNames.notebookTemplates,
  });

  const searchResults = await vectorStore.similaritySearch(searchTerms, 1);

  debug('searchNotebooks: search results "%j"', searchResults);

  const notebookIds = searchResults.map(
    (searchResult) => searchResult.metadata.id
  );

  const data = await tables();
  return data.pads.batchGet(notebookIds);
};
