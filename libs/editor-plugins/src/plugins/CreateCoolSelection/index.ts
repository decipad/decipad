import { createOnCursorChangePluginFactory } from '../../pluginFactories';
import {
  blockSelectionSelectors,
  blockSelectionStore,
  copySelectedBlocks,
} from '@udecode/plate-selection';
import {} from 'slate';

function range(num1: number, num2: number) {
  const start = Math.min(num1, num2);
  const result = [];
  const end = Math.max(num1, num2);
  for (let i = start; i <= end; i += 1) {
    result.push(i);
  }
  return result;
}

export const CreateCoolSelection = createOnCursorChangePluginFactory(
  'BLOCK_SELECTION_PLUGIN',
  (editor) => (event) => {
    const { selection } = editor;
    if (!selection) return;
    if (selection.focus.path[0] !== selection.anchor.path[0]) {
      const blockRange = range(
        selection.focus.path[0],
        selection.anchor.path[0]
      );
      const ids: Set<string> = new Set();

      for (let i = blockRange[0]; i <= blockRange.at(-1)!; i += 1) {
        ids.add(editor.children[i].id);
      }
      blockSelectionStore.set.selectedIds(ids);
      window.blockSelectionSelectors = blockSelectionSelectors;
      window.editor = editor;
      window.copySelectedBlocks = () => copySelectedBlocks(editor);
      // editor.deselect();
    }
  }
);
