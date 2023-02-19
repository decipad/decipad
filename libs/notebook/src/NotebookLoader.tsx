import { FC, Suspense, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useLocation } from 'react-router-dom';
import {
  ComputerContextProvider,
  useEditorUserInteractionsContext,
} from '@decipad/react-contexts';
import { useEditorPlugins } from '@decipad/editor-config';
import { useNotebookState } from '@decipad/notebook-state';
import { useToast } from '@decipad/toast';
import { EditorPlaceholder } from '@decipad/ui';
import { Editor } from '@decipad/editor';
import { useNotebookWarning } from './useNotebookWarning';
import type { NotebookProps } from './NotebokProps';
import { InitialSelection } from './InitialSelection';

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

  console.log('notebookMetaLoaded', notebookMetaLoaded);
  console.log('initialState', initialState);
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

  const loaded = loadedFromRemote || timedOutLoadingFromRemote;

  useNotebookWarning();
  console.log('YEAHHHHH', loaded);

  return (
    <Suspense fallback={<EditorPlaceholder />}>
      <ComputerContextProvider computer={computer}>
        <Editor
          notebookLoadedPromise={notebookLoadedPromise}
          notebookId={notebookId}
          loaded={loaded}
          isSavedRemotely={editor?.isSavedRemotely()}
          editor={editor}
          readOnly={readOnly}
        >
          <InitialSelection loaded={loaded} editor={editor} />
        </Editor>
      </ComputerContextProvider>
    </Suspense>
  );
};
