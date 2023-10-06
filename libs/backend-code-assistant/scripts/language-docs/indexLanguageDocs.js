#!/usr/bin/env node
/* eslint-disable no-console */
/* eslint-disable no-await-in-loop */
const { searchStore } = require('../../config/searchStore');
const { readFile } = require('node:fs/promises');
const { RecursiveCharacterTextSplitter } = require('langchain/text_splitter');
const { languageDocs, languageDocPath } = require('../../config/languageDocs');
const { indexNames } = require('../../config/indexNames');
const { createVectorEmbedding } = require('./createVectorEmbedding');

const splitterChunkSize = 1000;
const splitterChunkOverlap = 100;

const indexLanguageDocs = async () => {
  const splitter = RecursiveCharacterTextSplitter.fromLanguage('markdown', {
    chunkSize: splitterChunkSize,
    chunkOverlap: splitterChunkOverlap,
  });
  const store = await searchStore();
  for (const doc of languageDocs) {
    console.log(doc);
    const docContent = await readFile(languageDocPath(doc), {
      encoding: 'utf-8',
    });
    const chunks = await splitter.createDocuments([docContent]);
    let chunkIndex = -1;
    for (const chunk of chunks) {
      chunkIndex += 1;
      const vector = await createVectorEmbedding(chunk.pageContent);
      await store.index({
        id: `${doc}/chunks/${chunkIndex}`,
        index: indexNames.languageDocs,
        body: {
          embeddings_vector: vector,
        },
      });
    }
  }
};

(async () => {
  console.log('Going to index language docs');
  await indexLanguageDocs();
  console.log('Done.');
})();
