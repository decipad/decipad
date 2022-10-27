import { DocSyncEditor } from '@decipad/docsync';
import { Editor, useEditorPlugins } from '@decipad/editor';
import { BubbleEditor } from '@decipad/editor-components';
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
import { insertLiveConnection } from 'libs/editor-components/src/InteractiveParagraph/insertLiveConnection';
import { FC, ReactNode, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import {
  EditorUserInteractionsProvider,
  useEditorUserInteractionsContext,
} from '../../react-contexts/src/editor-user-interactions';
import { InitialSelection } from './InitialSelection';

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
  initialState?: string;
  onEditor: (editor: MyEditor) => void;
  onDocsync: (docsync: DocSyncEditor) => void;
}

type NotebookStarterChecklistProps = {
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
  initialState,
  onEditor,
  onDocsync,
}: NotebookProps) => {
  const {
    initComputer,
    initEditor,
    editor,
    computer,
    loadedFromRemote,
    timedOutLoadingFromRemote,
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
  const loaded = loadedFromRemote || timedOutLoadingFromRemote;

  useEffect(() => {
    if (editor) {
      onEditor(editor);
    }
  }, [editor, onEditor]);

  useEffect(() => {
    if (!computer) {
      initComputer();
    } else if (!editor && plugins) {
      initEditor(notebookId, {
        plugins,
        docsync: {
          readOnly,
          authSecret: secret,
          connectionParams,
          initialState,
        },
      });
    }
  }, [
    computer,
    connectionParams,
    editor,
    initComputer,
    initEditor,
    initialState,
    notebookId,
    plugins,
    readOnly,
    secret,
  ]);

  useEffect(() => {
    if (editor && editor.id !== notebookId) {
      destroy();
    }
  }, [destroy, editor, notebookId]);

  useEffect(() => {
    return destroy; // always destroy the editor on unmount
  }, [destroy]);

  // docSync

  useEffect(() => {
    if (editor) {
      onDocsync(editor);
    }
  }, [editor, onDocsync]);

  // import external doc
  const { search } = useLocation();
  const qs = useMemo(() => new URLSearchParams(search), [search]);
  useEffect(() => {
    const importThing = qs.get('import');
    if (loaded && computer && editor && importThing) {
      (async () => {
        await insertLiveConnection({
          computer,
          editor,
          source: 'gsheets',
          url: importThing,
        });
      })();
    }
  }, [computer, editor, loaded, qs]);

  if (editor) {
    return (
      <ComputerContextProvider computer={computer}>
        <BubbleEditor>
          <Editor
            notebookId={notebookId}
            loaded={loaded}
            isSavedRemotely={editor.isSavedRemotely()}
            editor={editor}
            readOnly={readOnly}
          >
            <InitialSelection loaded={loaded} editor={editor} />
          </Editor>
        </BubbleEditor>
      </ComputerContextProvider>
    );
  }
  return null;
};

export const Notebook: FC<NotebookStarterChecklistProps & NotebookProps> = (
  props
) => {
  const { checklistState, onChecklistStateChange, ...rest } = props;
  return (
    <NotebookStateProvider>
      <EditorUserInteractionsProvider>
        <NotebookWithChecklist
          checklistState={checklistState}
          onChecklistStateChange={onChecklistStateChange}
        >
          <InsideNotebookState {...rest} />
        </NotebookWithChecklist>
      </EditorUserInteractionsProvider>
    </NotebookStateProvider>
  );
};

const NotebookWithChecklist: FC<
  NotebookStarterChecklistProps & { children: ReactNode }
> = ({ checklistState, onChecklistStateChange, children }) => {
  const { loadedFromLocal, loadedFromRemote, timedOutLoadingFromRemote } =
    useNotebookState();

  return (
    <StarterChecklistContextProvider
      loaded={
        loadedFromLocal && (loadedFromRemote || timedOutLoadingFromRemote)
      }
      initialState={checklistState}
      onStateChange={onChecklistStateChange}
    >
      {children}
    </StarterChecklistContextProvider>
  );
};
