import { MyEditor } from '@decipad/editor-types';
import { Program } from '@decipad/computer';
import { elementToLanguageBlock } from './elementToLanguageBlock';

export const documentToProgram = (editor: MyEditor): Program => {
  let program: Program = [];

  for (const element of editor.children) {
    if (!('type' in element) || !('id' in element)) {
      continue;
    }

    const languageBlocks = elementToLanguageBlock(editor, element);
    if (languageBlocks == null) {
      continue;
    }

    program = program.concat(languageBlocks);
  }

  return program;
};
