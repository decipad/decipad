import { createTPlateRootEditor, RootEditor } from '@decipad/editor-types';
import { getNotebookContent } from '@decipad/backend-notebook-content';
import { editorPlugins } from './editorPlugins';

export const getEditor = async (notebookId: string): Promise<RootEditor> => {
  const doc = await getNotebookContent(notebookId);
  const editor: RootEditor = createTPlateRootEditor({
    plugins: editorPlugins(),
  });
  editor.children = doc.children;
  return editor;
};
