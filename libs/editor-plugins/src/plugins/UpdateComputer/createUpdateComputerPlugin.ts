import { Subject } from 'rxjs';
import { Computer, ComputeRequest, ProgramBlock } from '@decipad/computer';
import { MyElement, MyPlatePlugin, dirtyBlocks } from '@decipad/editor-types';
import { editorToProgram } from '@decipad/editor-language-elements';
import { debounce } from 'lodash';
import { getNode, isElement } from '@udecode/plate';

export interface UpdateComputerPluginProps {
  computeRequests: Subject<ComputeRequest>;
}

const DEBOUNCE_UPDATE_COMPUTER_MS = 500;

export const createUpdateComputerPlugin = (
  computer: Computer
): MyPlatePlugin => ({
  key: 'UPDATE_COMPUTER_PLUGIN',
  withOverrides: (editor) => {
    const { onChange, apply } = editor;
    const programCache = new Map<string, ProgramBlock>();

    let dirtyBlocksSet = new Set<MyElement>();
    const compute = debounce(async () => {
      const dirty = dirtyBlocksSet;
      dirtyBlocksSet = new Set();
      // eslint-disable-next-line no-param-reassign
      editor[dirtyBlocks] = dirtyBlocksSet;
      const programUpdates = await editorToProgram(editor, dirty, computer);
      for (const update of programUpdates) {
        programCache.set(update.id, update);
      }
      const newRequest = { program: Array.from(programCache.values()) };
      computer.pushCompute(newRequest);
    }, DEBOUNCE_UPDATE_COMPUTER_MS);

    // eslint-disable-next-line no-param-reassign
    editor[dirtyBlocks] = dirtyBlocksSet;

    for (const block of editor.children) {
      dirtyBlocksSet.add(block);
    }

    // eslint-disable-next-line no-param-reassign
    editor.apply = (op) => {
      apply(op);
      const { path } = op;
      if (Array.isArray(path) && path.length > 0) {
        const node = getNode(editor, [path[0]]);
        if (isElement(node)) {
          if (op.type === 'remove_node') {
            programCache.delete(node.id);
          } else {
            dirtyBlocksSet.add(node);
          }
        }
      }
    };

    // eslint-disable-next-line no-param-reassign
    editor.onChange = () => {
      compute();
      onChange();
    };

    compute();

    return editor;
  },
});
