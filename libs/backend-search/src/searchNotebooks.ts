import { ChatOpenAI } from 'langchain/chat_models/openai';
import { OpenAIEmbeddings } from 'langchain/embeddings/openai';
import { HumanMessage, SystemMessage } from 'langchain/schema';
import { OpenSearchVectorStore } from 'langchain/vectorstores/opensearch';
import { thirdParty } from '../../backend-config/src';
import tables from '../../tables/src';
import type { PadRecord } from '@decipad/backendtypes';
import { searchStore } from './searchStore';

export const searchNotebooks = async (prompt: string): Promise<PadRecord[]> => {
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

  const embeddings = new OpenAIEmbeddings({
    openAIApiKey: thirdParty().openai.apiKey,
  });

  const searchClient = await searchStore();

  console.log('search client', searchClient);

  const vectorStore = new OpenSearchVectorStore(embeddings, {
    client: searchClient,
    indexName: 'notebooks-templates',
  });

  const searchResults = await vectorStore.similaritySearch(searchTerms, 1);

  const notebookIds = searchResults.map(
    (searchResult) => searchResult.metadata.id
  );

  const data = await tables();
  return data.pads.batchGet(notebookIds);
};
