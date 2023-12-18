import { TElement, Value, isCollapsed, isText } from '@udecode/plate-common';
import { BaseEditor, Transforms } from 'slate';
import { createOnKeyDownPluginFactory } from '../../pluginFactories';
import { blockSelectionStore } from '@udecode/plate-selection';
import { MyGenericEditor } from '@decipad/editor-types';

function selectAll(editor: MyGenericEditor<Value>): void {
  const ids = editor.children.map((n) => n.id);
  blockSelectionStore.set.selectedIds(new Set(ids));
}

function isEmptyNode(node: TElement): boolean {
  return (
    node.children.length === 1 &&
    isText(node.children[0]) &&
    node.children[0].text.length === 0
  );
}

export const createSelectionShortcutPlugin = createOnKeyDownPluginFactory({
  name: 'SELECTION_SHORTCUT_PLUGIN',
  plugin: (editor) => (event) => {
    const { selection } = editor;

    if ((event.metaKey || event.ctrlKey) && event.key === 'a') {
      event.preventDefault();

      if (!selection) {
        // The cursor is not on any node inside the editor, select everything.
        selectAll(editor);
        return;
      }

      if (
        !isCollapsed(selection) ||
        isEmptyNode(editor.children[selection.anchor.path[0]])
      ) {
        // NOT isCollapsed means we are selecting something, cursor is not at a single point.
        selectAll(editor);

        // Lets deselect the editor, just because we don't want to have the browser selection (ugly, blue overlay).
        // And the nice blocks selected.
        editor.deselect();
        return;
      }

      // Otherwise, lets fully select the current block.
      Transforms.select(editor as BaseEditor, selection.anchor.path);
    }
  },
});
