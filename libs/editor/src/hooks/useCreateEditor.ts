import { useNotebookTitlePlugin } from '@decipad/editor-plugins';
import { Computer } from '@decipad/computer';
import { useMemo } from 'react';
import { MyEditor } from '@decipad/editor-types';
import * as configuration from '../configuration';
import { createEditor } from '../utils/createEditor';

export interface UseCreateEditorProps {
  editor?: MyEditor;
  notebookId: string;
  readOnly: boolean;
  computer: Computer;
}

export const useCreateEditor = ({
  editor: slateEditor,
  notebookId,
  readOnly = false,
  computer,
}: UseCreateEditorProps) => {
  const notebookTitlePlugin = useNotebookTitlePlugin({
    notebookId,
    readOnly,
  });

  const editorPlugins = useMemo(
    () => [...configuration.plugins(computer), notebookTitlePlugin],
    [computer, notebookTitlePlugin]
  );

  const editor = useMemo(
    () =>
      createEditor({
        notebookId,
        editor: slateEditor,
        plugins: editorPlugins,
      }),
    [slateEditor, editorPlugins, notebookId]
  );

  return editor;
};
