const { OpenAIEmbeddings } = require('langchain/embeddings/openai');

export const createVectorEmbedding = async (content) => {
  const embeddings = new OpenAIEmbeddings({
    openAIApiKey: process.env.OPENAI_API_KEY,
    modelName: 'text-embedding-ada-002',
  });

  const vector = await embeddings.embedDocuments([content]);
  return vector[0];
};
