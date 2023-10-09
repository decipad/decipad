#!/usr/bin/env node
/* eslint-disable no-console */
/* eslint-disable no-await-in-loop */
const { searchStore } = require('../../config/searchStore');
const { readFile } = require('node:fs/promises');
const { RecursiveCharacterTextSplitter } = require('langchain/text_splitter');
const { languageDocs, languageDocPath } = require('../../config/languageDocs');
const { indexNames } = require('../../config/indexNames');
const { createVectorEmbedding } = require('./createVectorEmbedding');
const { cleanMarkdown } = require('../utils/cleanMarkdown');

const splitterChunkSize = 1000;
const splitterChunkOverlap = 100;

const indexLanguageDocs = async () => {
  const splitter = RecursiveCharacterTextSplitter.fromLanguage('markdown', {
    chunkSize: splitterChunkSize,
    chunkOverlap: splitterChunkOverlap,
  });
  const store = await searchStore();
  for (const doc of languageDocs) {
    console.log(`-------------> ${doc}`);
    const docContent = await cleanMarkdown(
      await readFile(languageDocPath(doc), {
        encoding: 'utf-8',
      })
    );
    console.log('doc content:', docContent);
    const chunks = await splitter.createDocuments([docContent]);
    let chunkIndex = -1;
    for (const chunk of chunks) {
      console.log(`chunk:\n${chunk.pageContent}`);
      chunkIndex += 1;
      const vector = await createVectorEmbedding(chunk.pageContent);
      const id = `${doc}/chunks/${chunkIndex}`;
      await store.index({
        id,
        index: indexNames.languageDocsVector,
        body: { chunk: chunk.pageContent, embeddings_vector: vector },
      });
      // await store.index({
      //   id,
      //   index: indexNames.languageDocsContent,
      //   body: {
      //     chunk: chunk.pageContent,
      //   },
      // });
    }
  }
};

(async () => {
  console.log('Going to index language docs');
  await indexLanguageDocs();
  console.log('Done.');
})();
