import { createTPlateRootEditor, RootEditor } from '@decipad/editor-types';
import { getNotebookContent } from '@decipad/backend-notebook-content';

export const getEditor = async (notebookId: string): Promise<RootEditor> => {
  const doc = await getNotebookContent(notebookId);
  const editor = createTPlateRootEditor();
  editor.children = doc.children;
  return editor;
};
