import { DocSyncEditor } from '@decipad/docsync';
import { Editor, useCreateEditor } from '@decipad/editor';
import { BubbleEditor } from '@decipad/editor-components';
import { MyEditor } from '@decipad/editor-types';
import {
  NotebookStateProvider,
  useNotebookState,
} from '@decipad/notebook-state';
import { ComputerContextProvider } from '@decipad/react-contexts';
import { useToast } from '@decipad/toast';
import { useSession } from 'next-auth/react';
import { FC, useEffect, useState } from 'react';
import {
  EditorUserInteractionsProvider,
  useEditorUserInteractionsContext,
} from '../../react-contexts/src/editor-user-interactions';

export interface NotebookConnectionParams {
  url: string;
  token: string;
}

export interface NotebookProps {
  notebookId: string;
  notebookTitle: string;
  onNotebookTitleChange: (newValue: string) => void;
  readOnly: boolean;
  secret?: string;
  connectionParams: NotebookConnectionParams | undefined;
  onEditor: (editor: MyEditor) => void;
  onDocsync: (docsync: DocSyncEditor) => void;
}

const InsideNotebookState = ({
  notebookId,
  notebookTitle,
  onNotebookTitleChange,
  readOnly,
  secret,
  connectionParams,
  onEditor,
  onDocsync,
}: NotebookProps) => {
  // User warning
  const toast = useToast();
  const { data: session } = useSession();

  const [synchronizedEditor, setSynchronizedEditor] = useState<
    DocSyncEditor | undefined
  >();

  // DocSync

  const {
    docSyncEditor,
    computer,
    init,
    loadedFromRemote,
    timedOutLoadingFromRemote,
    hasLocalChanges,
    destroy,
  } = useNotebookState();
  useEffect(() => {
    init(notebookId, {
      authSecret: secret,
      connectionParams,
    });
  }, [init, destroy, notebookId, secret, connectionParams]);

  useEffect(() => {
    return destroy; // always destroy the editor on unmount
  }, [destroy]);

  useEffect(() => {
    if (
      (loadedFromRemote || timedOutLoadingFromRemote) &&
      docSyncEditor !== synchronizedEditor
    ) {
      if (synchronizedEditor) {
        try {
          synchronizedEditor.disconnect();
          synchronizedEditor.destroy();
        } catch (err) {
          console.error('error destroying editor', err);
        }
      }
      setSynchronizedEditor(docSyncEditor);
    }
    return () => docSyncEditor?.destroy();
  }, [
    docSyncEditor,
    loadedFromRemote,
    synchronizedEditor,
    timedOutLoadingFromRemote,
  ]);

  const interactions = useEditorUserInteractionsContext();

  // Editor
  // Needs to be created last so other editor (e.g. docsync editor) wrapping editor functions
  // (e.g. apply, onChange) can be called with the latest values transformed via plugins. Things
  // get called from the outside in.
  const editor = useCreateEditor({
    editor: synchronizedEditor,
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

  // docSync

  useEffect(() => {
    if (docSyncEditor) {
      onDocsync(docSyncEditor);
    }
  }, [docSyncEditor, onDocsync]);

  // changes warning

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

  // computer

  if (editor) {
    return (
      <ComputerContextProvider computer={computer}>
        <BubbleEditor>
          <Editor
            notebookId={notebookId}
            loaded={loadedFromRemote || timedOutLoadingFromRemote}
            editor={editor}
            readOnly={readOnly}
          />
        </BubbleEditor>
      </ComputerContextProvider>
    );
  }
  return null;
};

export const Notebook: FC<NotebookProps> = (props) => {
  return (
    <NotebookStateProvider>
      <EditorUserInteractionsProvider>
        <InsideNotebookState {...props}></InsideNotebookState>
      </EditorUserInteractionsProvider>
    </NotebookStateProvider>
  );
};
