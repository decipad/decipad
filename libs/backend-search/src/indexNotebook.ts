import { PadRecord } from '@decipad/backendtypes';
import { searchStore } from './searchStore';
import { indexNames } from './config';
import { OpenAIEmbeddings } from 'langchain/embeddings/openai';
import { HumanMessage, SystemMessage } from 'langchain/schema';
import { ChatOpenAI } from 'langchain/chat_models/openai';
import { thirdParty } from '../../backend-config/src';
import { debug } from './debug';

interface ErrorWithType extends Error {
  type: string;
}

const maxShorteningAttempts = 3;

const shortenNotebook = async (content: string): Promise<string> => {
  debug('shortenNotebook', content);
  const chat = new ChatOpenAI({
    openAIApiKey: thirdParty().openai.apiKey,
    temperature: 0,
  });
  const result = await chat.predictMessages([
    new SystemMessage(
      'You use your judgement to create a shortened version of the document given by the user.'
    ),
    new HumanMessage(content),
  ]);

  debug('shortenNotebook: result', result.content);

  return result.content;
};

export const indexNotebook = async (
  notebook: PadRecord,
  content: string,
  previousAttempts = 0
): Promise<void> => {
  debug('indexNotebook', { notebook, content, previousAttempts });
  const store = await searchStore();

  const embeddings = new OpenAIEmbeddings({
    openAIApiKey: thirdParty().openai.apiKey,
  });

  let vector;
  try {
    vector = await embeddings.embedDocuments([content]);
  } catch (err) {
    debug(err);
    if (
      (err as ErrorWithType).type.includes('invalid_request_error') &&
      maxShorteningAttempts > previousAttempts
    ) {
      return indexNotebook(
        notebook,
        await shortenNotebook(content),
        previousAttempts + 1
      );
    }
    throw err;
  }

  await store.index({
    id: notebook.id,
    index: indexNames.notebookTemplates,
    body: {
      embeddings_vector: {
        values: vector,
      },
    },
  });
};
