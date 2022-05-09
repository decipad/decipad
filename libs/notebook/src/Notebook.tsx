import { ReactNode, useCallback, useEffect, useState } from 'react';
import { Editor, useCreateEditor } from '@decipad/editor';
import { useDocSync } from '@decipad/editor-plugins';
import { NotebookPage } from '@decipad/ui';
import { captureException } from '@sentry/browser';
import {
  ComputerContextProvider,
  EditorReadOnlyContext,
  ResultsContext,
} from '@decipad/react-contexts';
import { Computer } from '@decipad/language';
import { OnLoadedCallback } from '@decipad/docsync';
import { PlateEditor } from '@udecode/plate';
import { useToast } from '@decipad/toast';
import { useSession } from 'next-auth/client';

const LOAD_REMOTELY_TIMEOUT_MS = 5_000;

export interface NotebookProps {
  notebookId: string;
  readOnly: boolean;
  icon: ReactNode;
  topbar: ReactNode;
  secret?: string;
  onEditor: (editor: PlateEditor) => void;
}

export const Notebook = ({
  notebookId,
  readOnly,
  icon,
  secret,
  topbar,
  onEditor,
}: NotebookProps) => {
  // Computer
  const [computer] = useState(() => new Computer());

  // Editor
  const editor = useCreateEditor({
    notebookId,
    computer,
  });

  // DocSync
  const [loaded, setLoaded] = useState(false);
  const [loadedLocally, setLoadedLocally] = useState(false);
  const onLoaded: OnLoadedCallback = useCallback((source) => {
    if (source === 'remote') {
      setLoaded(true);
    } else if (source === 'local') {
      setLoadedLocally(true);
    }
  }, []);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    if (!loaded && loadedLocally) {
      timeout = setTimeout(() => {
        if (!loaded) {
          setLoaded(true);
        }
      }, LOAD_REMOTELY_TIMEOUT_MS);
    }
    return () => {
      if (timeout) {
        clearTimeout(timeout);
      }
    };
  }, [loaded, loadedLocally]);

  useDocSync({
    notebookId,
    editor,
    authSecret: secret,
    onError: captureException,
    onLoaded,
    readOnly,
  });

  useEffect(() => {
    onEditor(editor);
  }, [editor, onEditor]);

  // User warning

  const toast = useToast();
  const [session] = useSession();
  const needsUnsavedWarning = readOnly;
  const warning: string | false =
    needsUnsavedWarning &&
    `Any change to this document will not be saved to our servers.${
      (session?.user &&
        ' You will have to duplicate this notebook for that.') ||
      ''
    }`;
  const [needsWarningToast, setNeedsWarningToast] =
    useState(needsUnsavedWarning);

  useEffect(() => {
    const { onChange } = editor;
    editor.onChange = () => {
      if (loaded && warning && needsWarningToast) {
        toast(warning, 'warning');
        setNeedsWarningToast(false);
        editor.onChange = onChange;
      }
      onChange();
    };
    return () => {
      editor.onChange = onChange;
    };
  }, [editor, loaded, needsWarningToast, toast, warning]);

  return (
    <ComputerContextProvider computer={computer}>
      <EditorReadOnlyContext.Provider value={false}>
        <ResultsContext.Provider value={computer.results.asObservable()}>
          <NotebookPage
            notebook={
              <Editor
                notebookId={notebookId}
                loaded={loaded}
                editor={editor}
                readOnly={readOnly}
              />
            }
            notebookIcon={icon}
            topbar={topbar}
            warning={warning}
          />
        </ResultsContext.Provider>
      </EditorReadOnlyContext.Provider>
    </ComputerContextProvider>
  );
};
