import { Element } from '@decipad/editor-types';
import { Program } from '@decipad/language';
import { elementToLanguageBlock } from './elementToProgramBlock';

export const documentToProgram = (doc: Element[]): Program => {
  const program: Program = [];

  for (const element of doc) {
    if (!('type' in element) || !('id' in element)) {
      continue;
    }

    const languageBlock = elementToLanguageBlock(element);
    if (languageBlock == null) {
      continue;
    }

    program.push(languageBlock);
  }

  return program;
};
