import { createOnCursorChangePluginFactory } from '../../pluginFactories';
import { dndStore } from '@decipad/editor-components';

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
      const ids: string[] = [];

      for (let i = blockRange[0]; i <= blockRange.at(-1)!; i += 1) {
        ids.push(editor.children[i].id);
      }
      dndStore.set.draggingIds(new Set(ids));
      editor.setSelection({});
    }
  }
);
