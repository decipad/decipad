import { FC, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { DocSyncEditor } from '@decipad/docsync';
import { BubbleEditor } from '@decipad/editor-components';
import { Editor } from '@decipad/editor';
import { MyEditor } from '@decipad/editor-types';
import {
  NotebookStateProvider,
  useNotebookState,
} from '@decipad/notebook-state';
import {
  ComputerContextProvider,
  StarterChecklistContextProvider,
  StarterChecklistInitialState,
  StarterChecklistStateChange,
} from '@decipad/react-contexts';
import { useToast } from '@decipad/toast';
import { EditorUserInteractionsProvider } from '../../react-contexts/src/editor-user-interactions';
import { useNotebook } from './useNotebook';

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

type NotebookStarterChecklistProps = NotebookProps & {
  checklistState: StarterChecklistInitialState;
  onChecklistStateChange: (props: StarterChecklistStateChange) => void;
};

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

  // DocSync

  const {
    docSyncEditor,
    computer,
    loadedFromRemote,
    timedOutLoadingFromRemote,
    hasLocalChanges,
    destroy,
  } = useNotebookState();

  useEffect(() => {
    return destroy; // always destroy the editor on unmount
  }, [destroy]);

  // Editor
  // Needs to be created last so other editor (e.g. docsync editor) wrapping editor functions
  // (e.g. apply, onChange) can be called with the latest values transformed via plugins. Things
  // get called from the outside in.
  const { editor } = useNotebook({
    notebookId,
    readOnly,
    secret,
    connectionParams,
    notebookTitle,
    onNotebookTitleChange,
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

export const Notebook: FC<NotebookStarterChecklistProps> = (props) => {
  return (
    <NotebookStateProvider>
      <EditorUserInteractionsProvider>
        <NotebookWithChecklist {...props} />
      </EditorUserInteractionsProvider>
    </NotebookStateProvider>
  );
};

const NotebookWithChecklist: FC<NotebookStarterChecklistProps> = (props) => {
  const { loadedFromLocal, loadedFromRemote } = useNotebookState();
  const { checklistState, onChecklistStateChange, ...rest } = props;

  return (
    <StarterChecklistContextProvider
      loaded={loadedFromLocal && loadedFromRemote}
      initialState={checklistState}
      onStateChange={onChecklistStateChange}
    >
      <InsideNotebookState {...rest}></InsideNotebookState>
    </StarterChecklistContextProvider>
  );
};
