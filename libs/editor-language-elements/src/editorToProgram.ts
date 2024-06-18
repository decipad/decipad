import type {
  AnyElement,
  MinimalRootEditor,
  MyEditor,
} from '@decipad/editor-types';
import {
  elementToLanguageBlocks,
  interactiveElementTypes,
} from './elementToLanguageBlock';
import type { Computer, Program } from '@decipad/computer-interfaces';

export { interactiveElementTypes };

export const editorToProgram = async (
  _editor: MinimalRootEditor | MyEditor,
  blocks: Iterable<AnyElement>,
  computer: Computer
): Promise<Program> => {
  const program: Program = [];
  // const editor = _editor as any as TEditor;

  // const suggestions =
  //   editor.activeScenario && scenarios[editor.activeScenario]?.suggestions;

  for (const element of blocks) {
    if (!('type' in element) || !('id' in element)) {
      continue;
    }

    let blockResult: Program | null;
    // if (suggestions && suggestions[element.id]) {
    //   blockResult = parseElementAsVariableAssignment(
    //     element.id,
    //     element.id + '_hello',
    //     // Not sure about this
    //     suggestions[element.id][1]
    //   );
    // } else {
    // eslint-disable-next-line no-await-in-loop
    blockResult = await elementToLanguageBlocks(_editor, computer, element);
    // }

    if (!blockResult) {
      continue;
    }

    program.push(...blockResult);
  }

  return program;
};
