import { Subject } from 'rxjs';
import { Computer, ComputeRequest, ProgramBlock } from '@decipad/computer';
import { MyElement, MyPlatePlugin } from '@decipad/editor-types';
import {
  editorToProgram,
  interactiveElementTypes,
} from '@decipad/editor-language-elements';
import { debounce } from 'lodash';
import { getNode, isElement } from '@udecode/plate';
import { affectedBlocks } from './affectedBlocks';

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
    let dirtyBlocksSet = new Map<string, MyElement>();

    const compute = async () => {
      const dirty = dirtyBlocksSet;
      dirtyBlocksSet = new Map();
      // eslint-disable-next-line no-param-reassign
      const programUpdates = await editorToProgram(
        editor,
        dirty.values(),
        computer
      );
      for (const update of programUpdates) {
        programCache.set(update.id, update);
      }
      const newRequest = { program: Array.from(programCache.values()) };
      computer.pushCompute(newRequest);
    };

    let computing: Promise<void> | undefined;
    let next: (() => void) | undefined;

    const pushCompute = () => {
      if (computing) {
        next = pushCompute;
      } else {
        computing = compute().then(() => {
          computing = undefined;
          if (next) {
            const n = next;
            next = undefined;
            n();
          }
        });
      }
    };

    const maybeCompute = debounce(pushCompute, DEBOUNCE_UPDATE_COMPUTER_MS);

    for (const block of editor.children) {
      dirtyBlocksSet.set(block.id, block);
    }

    const removeNode = (id: string) => {
      console.log('remove node', id);
      programCache.delete(id);
      dirtyBlocksSet.delete(id);
    };

    // eslint-disable-next-line no-param-reassign
    editor.apply = (op) => {
      apply(op);
      for (const block of affectedBlocks(op)) {
        let node = getNode(editor, [block]);
        if (!node && op.type === 'remove_node') {
          node = op.node as MyElement;
        }
        if (isElement(node)) {
          if (op.type === 'remove_node') {
            removeNode(node.id);
          } else if (interactiveElementTypes.has(node.type)) {
            dirtyBlocksSet.set(node.id, node);
          }
        }
      }
    };

    // eslint-disable-next-line no-param-reassign
    editor.onChange = () => {
      maybeCompute();
      onChange();
    };

    maybeCompute();

    return editor;
  },
});
