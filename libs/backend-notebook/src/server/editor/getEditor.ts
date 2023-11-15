import type { RemoteComputer } from '@decipad/remote-computer';
// eslint-disable-next-line no-restricted-imports
import type { Computer } from '@decipad/computer';
import { BlockProcessor, EditorController } from '@decipad/notebook-tabs';
import { editorPlugins } from './editorPlugins';

interface GetEditorOptions {
  notebookId: string;
  computer: RemoteComputer;
}

export const getEditor = async ({
  notebookId,
  computer,
}: GetEditorOptions): Promise<EditorController> => {
  const editor = new EditorController(notebookId, editorPlugins({ computer }));
  // eslint-disable-next-line no-new
  new BlockProcessor(editor, computer as Computer, 0);
  return editor;
};
