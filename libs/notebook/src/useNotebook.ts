import { useMemo, useEffect, useCallback, useContext } from 'react';
import { useNotebookState } from '@decipad/notebook-state';
import { useNotebookTitlePlugin } from '@decipad/editor-plugins';
import { createTPlateEditor, MyEditor } from '@decipad/editor-types';
import { getDefined } from '@decipad/utils';
import { ClientEventsContext } from '@decipad/client-events';
import * as configuration from '../../editor/src/configuration';
import { useEditorUserInteractionsContext } from '../../react-contexts/src/editor-user-interactions';
import { NotebookConnectionParams } from './Notebook';

interface UseNotebookProps {
  notebookId: string;
  notebookTitle: string;
  secret?: string;
  readOnly: boolean;
  onNotebookTitleChange: (newValue: string) => void;
  connectionParams: NotebookConnectionParams | undefined;
}

interface UseNotebookValue {
  editor?: MyEditor;
}

export const useNotebook = ({
  notebookId,
  notebookTitle,
  secret,
  readOnly,
  onNotebookTitleChange,
  connectionParams,
}: UseNotebookProps): UseNotebookValue => {
  const { docSyncEditor, computer, initComputer, init, destroy } =
    useNotebookState();

  const interactions = useEditorUserInteractionsContext();

  const notebookTitlePlugin = useNotebookTitlePlugin({
    notebookTitle,
    onNotebookTitleChange,
    readOnly,
  });

  const events = useContext(ClientEventsContext);

  const editorPlugins = useMemo(
    () =>
      computer && [
        ...configuration.plugins(computer, events, interactions),
        notebookTitlePlugin,
      ],
    [computer, events, interactions, notebookTitlePlugin]
  );

  const createEditor = useCallback(() => {
    const plugins = getDefined(editorPlugins);
    return createTPlateEditor({
      id: notebookId,
      plugins,
      disableCorePlugins: { history: true },
    });
  }, [editorPlugins, notebookId]);

  useEffect(() => {
    if (!computer) {
      initComputer();
    }
    if (editorPlugins) {
      editorPlugins &&
        init(notebookId, {
          authSecret: secret,
          connectionParams,
          createEditor,
        });
    }
  }, [
    init,
    destroy,
    notebookId,
    secret,
    connectionParams,
    computer,
    editorPlugins,
    initComputer,
    createEditor,
  ]);

  return { editor: docSyncEditor };
};
