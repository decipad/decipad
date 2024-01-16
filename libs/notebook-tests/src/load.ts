import { NotebookValue } from '@decipad/editor-types';
import { RootEditorController } from '@decipad/notebook-tabs';

export const loadNotebook = (
  editor: RootEditorController,
  notebook: NotebookValue
): void => {
  editor.withoutNormalizing(() => {
    const [title, ...tabs] = notebook;
    editor.apply({
      type: 'insert_node',
      path: [0],
      node: title,
    });
    tabs.forEach((tab, tabIndex) => {
      editor.apply({
        type: 'insert_node',
        path: [tabIndex + 1],
        node: {
          ...tab,
          children: [],
        },
      });

      tab.children.forEach((el, elIndex) => {
        editor.apply({
          type: 'insert_node',
          path: [tabIndex + 1, elIndex],
          node: el,
        });
      });
    });
  });
};
