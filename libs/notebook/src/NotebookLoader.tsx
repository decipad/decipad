import { FC, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useLocation } from 'react-router-dom';
import {
  ComputerContextProvider,
  useEditorUserInteractionsContext,
} from '@decipad/react-contexts';
import { useEditorPlugins } from '@decipad/editor-config';
import { useNotebookState } from '@decipad/notebook-state';
import { useToast } from '@decipad/toast';
import { Editor } from '@decipad/editor';
import { isServerSideRendering } from '@decipad/support';
import { useNotebookWarning } from './useNotebookWarning';
import type { NotebookProps } from './NotebokProps';
import { InitialSelection } from './InitialSelection';
import { useSuspenseWhileNotLoaded } from './useSuspenseWhileNotLoaded';

type NotebookLoaderProps = Omit<
  NotebookProps,
  'getAttachmentForm' | 'onAttached'
>;

export const NotebookLoader: FC<NotebookLoaderProps> = ({
  notebookId,
  notebookMetaLoaded,
  notebookTitle,
  onNotebookTitleChange,
  readOnly,
  secret,
  connectionParams,
  initialState,
  onEditor,
  onDocsync,
}) => {
  const toast = useToast();
  const { data: session } = useSession();

  const {
    notebookLoadedPromise,
    initEditor,
    editor,
    computer,
    loadedFromRemote,
    timedOutLoadingFromRemote,
    hasLocalChanges,
    destroy,
  } = useNotebookState();

  const loaded = loadedFromRemote || timedOutLoadingFromRemote;

  const interactions = useEditorUserInteractionsContext();

  const plugins = useEditorPlugins({
    notebookId,
    computer,
    readOnly,
    notebookTitle,
    onNotebookTitleChange,
    interactions,
  });

  useEffect(() => {
    if (editor) {
      onEditor(editor);
    }
  }, [editor, onEditor]);

  // notebook initialization: SSR
  if (notebookMetaLoaded && plugins && isServerSideRendering()) {
    // we need this for SSR
    initEditor(
      notebookId,
      {
        plugins,
        docsync: {
          readOnly,
          authSecret: secret,
          connectionParams,
          initialState,
          protocolVersion: 2,
        },
      },
      () => session ?? undefined
    );
  }

  // notebook initialization: client-side rendering
  useEffect(() => {
    if (notebookMetaLoaded && plugins) {
      initEditor(
        notebookId,
        {
          plugins,
          docsync: {
            readOnly,
            authSecret: secret,
            connectionParams,
            initialState,
            protocolVersion: 2,
          },
        },
        () => session ?? undefined
      );
    }
  }, [
    connectionParams,
    initEditor,
    initialState,
    notebookId,
    notebookMetaLoaded,
    plugins,
    readOnly,
    secret,
    session,
  ]);

  useSuspenseWhileNotLoaded({ loaded, loadedPromise: notebookLoadedPromise });

  const location = useLocation();

  useEffect(() => {
    return destroy; // always destroy the editor on unmount
  }, [destroy, location]);

  // docSync

  useEffect(() => {
    if (editor) {
      onDocsync(editor);
    }
  }, [editor, onDocsync]);

  const warning: string | false =
    readOnly &&
    `Changes to this notebook are not saved${
      (session?.user &&
        '. Please duplicate to customize and make it your own.') ||
      ''
    }`;
  const [toastedWarning, setToastedWarning] = useState(false);

  useEffect(() => {
    if (warning && hasLocalChanges && !toastedWarning) {
      setToastedWarning(true);
      toast(warning as string, 'warning', { autoDismiss: false });
    }
  }, [editor, hasLocalChanges, toast, toastedWarning, warning]);

  useNotebookWarning();

  return (
    <ComputerContextProvider computer={computer}>
      <Editor
        notebookId={notebookId}
        isSavedRemotely={editor?.isSavedRemotely()}
        editor={editor}
        readOnly={readOnly}
      >
        <InitialSelection loaded={loaded} editor={editor} />
      </Editor>
    </ComputerContextProvider>
  );
};
