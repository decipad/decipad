import { useGetNotebookMetaQuery } from '@decipad/graphql-client';
import { useNotebookWithIdState } from '@decipad/notebook-state';
import { useNotebookRoute } from '@decipad/routing';
import { useEditorEvents } from './useEditorEvents';
import { useNotebookWarning } from './useNotebookWarning';
import { useLocalBackupNotice } from './useLocalBackupNotice';
import { useEffect } from 'react';
import { plugins } from '@decipad/editor-config';
import { useSession } from 'next-auth/react';
import { useNotebookTitleChange } from '../Editor.helpers';
import { useIsReadOnlyPermission } from './useIsReadOnlyPermission';

export const useLoadEditor = () => {
  const { notebookId, secret } = useNotebookRoute();
  const [{ data: notebookMetaData }] = useGetNotebookMetaQuery({
    variables: { id: notebookId },
  });
  const { data: session } = useSession();

  const { onNotebookTitleChange } = useNotebookTitleChange(
    notebookId,
    notebookMetaData?.getPadById?.name
  );

  const isReadOnly = useIsReadOnlyPermission();

  const [docsync, initEditor, computer] = useNotebookWithIdState(
    (s) => [s.editor, s.initEditor, s.computer!] as const
  );
  const { padConnectionParams, initialState } =
    notebookMetaData?.getPadById ?? {};

  useEditorEvents(docsync);
  useNotebookWarning();
  useLocalBackupNotice();

  useEffect(() => {
    if (padConnectionParams == null || initialState == null) {
      return;
    }

    const editorPlugins = plugins({
      computer,
    });

    initEditor({
      notebookId,
      getSession: () => session ?? undefined,
      options: {
        plugins: editorPlugins,
        onChangeTitle: onNotebookTitleChange,
        docsync: {
          readOnly: isReadOnly,
          authSecret: secret,
          connectionParams: padConnectionParams,
          initialState,
          protocolVersion: 2,
        },
      },
    });
  }, [
    notebookId,
    initEditor,
    computer,
    padConnectionParams,
    initialState,
    onNotebookTitleChange,
    isReadOnly,
    secret,
    session,
  ]);
};
