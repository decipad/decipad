import { MainEditor, MyElement } from '@decipad/editor-types';
import type { Computer, Program } from '@decipad/computer';
import {
  elementToLanguageBlocks,
  interactiveElementTypes,
} from './elementToLanguageBlock';

export { interactiveElementTypes };

export async function hackyEditorToProgram(
  editor: MainEditor,
  blocks: Iterable<MyElement>,
  computer: Computer
): Promise<Program> {
  const program: Program = [];

  for (const element of blocks) {
    if (!('type' in element) || !('id' in element)) {
      continue;
    }

    // eslint-disable-next-line no-await-in-loop
    const blockResult = await elementToLanguageBlocks(
      editor,
      computer,
      element
    );
    if (!blockResult) {
      continue;
    }

    program.push(...blockResult);
  }

  return program;
}

export const editorToProgram = async (
  editor: MainEditor,
  blocks: Iterable<MyElement>,
  computer: Computer
): Promise<Program> => {
  const program: Program = [];

  for (const element of blocks) {
    if (!('type' in element) || !('id' in element)) {
      continue;
    }

    // eslint-disable-next-line no-await-in-loop
    const blockResult = await elementToLanguageBlocks(
      editor,
      computer,
      element
    );
    if (!blockResult) {
      continue;
    }

    program.push(...blockResult);
  }

  return program;
};
