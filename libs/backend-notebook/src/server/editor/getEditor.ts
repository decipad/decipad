import { createTPlateRootEditor, type RootEditor } from '@decipad/editor-types';
import type { RemoteComputer } from '@decipad/remote-computer';
import { getNotebookContent } from '@decipad/backend-notebook-content';
import { editorPlugins } from './editorPlugins';

interface GetEditorOptions {
  notebookId: string;
  computer: RemoteComputer;
}

export const getEditor = async ({
  notebookId,
  computer,
}: GetEditorOptions): Promise<RootEditor> => {
  const doc = await getNotebookContent(notebookId);
  const editor: RootEditor = createTPlateRootEditor({
    plugins: editorPlugins({ computer }),
  });
  editor.children = doc.children;
  return editor;
};
