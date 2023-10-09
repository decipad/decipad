import { OpenAIEmbeddings } from 'langchain/embeddings/openai';
import { LRUCache } from 'lru-cache';

const vectorCache = new LRUCache<string, number[]>({ max: 500 });

export const getVectorEmbedding = async (
  content: string
): Promise<number[]> => {
  const cached = vectorCache.get(content);
  if (cached) {
    return cached;
  }
  const embeddings = new OpenAIEmbeddings({
    openAIApiKey: process.env.OPENAI_API_KEY,
    modelName: 'text-embedding-ada-002',
  });

  const vector = (await embeddings.embedDocuments([content]))[0];
  vectorCache.set(content, vector);
  return vector;
};
