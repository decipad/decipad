import { AnyElement, MinimalRootEditor, MyEditor } from '@decipad/editor-types';
import type { RemoteComputer, Program } from '@decipad/remote-computer';
import {
  elementToLanguageBlocks,
  interactiveElementTypes,
} from './elementToLanguageBlock';
import { parseCell } from '@decipad/parse';
import { parseElementAsSourceCode } from './utils/parseElementAsSourceCode';
import { parseElementAsVariableAssignment } from './utils/parseElementAsVariableAssignment';

export { interactiveElementTypes };

export const editorToProgram = async (
  editor: MinimalRootEditor | MyEditor,
  blocks: Iterable<AnyElement>,
  computer: RemoteComputer
): Promise<Program> => {
  const program: Program = [];

  const scenarios = editor.scenarios;

  for (const element of blocks) {
    if (!('type' in element) || !('id' in element)) {
      continue;
    }

    if (
      scenarios[element.id] &&
      (editor as any).activeScenario === element.id
    ) {
      const blockResult = parseElementAsVariableAssignment(
        element.id,
        element.id + '_hello',
        scenarios[element.id]
      );
      program.push(...blockResult);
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
