import { DocSyncEditor } from '@decipad/docsync';
import { Editor, useCreateEditor } from '@decipad/editor';
import { Computer } from '@decipad/computer';
import {
  ComputerContextProvider,
  EditorReadOnlyContext,
  ResultsContext,
} from '@decipad/react-contexts';
import { useToast } from '@decipad/toast';
import { NotebookPage } from '@decipad/ui';
import { useSession } from 'next-auth/client';
import { FC, ReactNode, useEffect, useMemo, useState } from 'react';
import { MyEditor } from '@decipad/editor-types';
import { createEditor } from 'slate';
import {
  NotebookStateProvider,
  useNotebookState,
} from '@decipad/notebook-state';
import { useHistory } from 'react-router-dom';

export interface NotebookProps {
  notebookId: string;
  readOnly: boolean;
  icon: ReactNode;
  topbar: ReactNode;
  secret?: string;
  onEditor: (editor: MyEditor) => void;
  onDocsync: (docsync: DocSyncEditor) => void;
}

const InsideNotebookState = ({
  notebookId,
  readOnly,
  icon,
  secret,
  topbar,
  onEditor,
  onDocsync,
}: NotebookProps) => {
  // Computer
  const [computer] = useState(() => new Computer());

  const slateBaseEditor = useMemo(createEditor, [notebookId]);

  // User warning

  const toast = useToast();
  const [session] = useSession();
  const warning: string | false =
    readOnly &&
    `Changes to this notebook are not saved${
      (session?.user &&
        '. Please duplicate to customize and make it your own.') ||
      ''
    }`;
  const [toastedWarning, setToastedWarning] = useState(false);

  // DocSync

  const {
    syncClientState,
    docSyncEditor,
    initDocSync,
    loadedFromRemote,
    timedOutLoadingFromRemote,
    hasLocalChanges,
    destroyDocSync,
  } = useNotebookState();
  useEffect(() => {
    if (syncClientState === 'idle') {
      initDocSync(slateBaseEditor as MyEditor, notebookId, {
        authSecret: secret,
      });
    }
  }, [initDocSync, notebookId, secret, slateBaseEditor, syncClientState]);

  // Editor
  // Needs to be created last so other editor (e.g. docsync editor) wrapping editor functions
  // (e.g. apply, onChange) can be called with the latest values transformed via plugins. Things
  // get called from the outside in.
  const editor = useCreateEditor({
    editor: docSyncEditor,
    notebookId,
    computer,
    readOnly,
  });

  useEffect(() => {
    if (editor) {
      onEditor(editor);
    }
  }, [editor, onEditor]);

  useEffect(() => {
    if (docSyncEditor) {
      onDocsync(docSyncEditor);
    }
  }, [docSyncEditor, onDocsync]);

  useEffect(() => {
    if (warning && hasLocalChanges && !toastedWarning) {
      setToastedWarning(true);
      toast(warning as string, 'warning', { autoDismiss: false });
    }
  }, [editor, hasLocalChanges, toast, toastedWarning, warning]);

  const computerObservable = useMemo(
    () => computer.results.asObservable(),
    [computer.results]
  );

  const history = useHistory();
  useEffect(() => {
    return history.listen(destroyDocSync);
  }, [destroyDocSync, history]);

  return (
    (editor && (
      <ComputerContextProvider computer={computer}>
        <EditorReadOnlyContext.Provider value={readOnly}>
          <ResultsContext.Provider value={computerObservable}>
            <NotebookPage
              notebook={
                <Editor
                  notebookId={notebookId}
                  loaded={loadedFromRemote || timedOutLoadingFromRemote}
                  editor={editor}
                  readOnly={readOnly}
                />
              }
              notebookIcon={icon}
              topbar={topbar}
            />
          </ResultsContext.Provider>
        </EditorReadOnlyContext.Provider>
      </ComputerContextProvider>
    )) ||
    null
  );
};

export const Notebook: FC<NotebookProps> = (props) => {
  return (
    <NotebookStateProvider>
      <InsideNotebookState {...props}></InsideNotebookState>
    </NotebookStateProvider>
  );
};
