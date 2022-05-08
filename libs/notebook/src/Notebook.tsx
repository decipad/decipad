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

const LOAD_REMOTELY_TIMEOUT_MS = 5_000;

export interface NotebookProps {
  notebookId: string;
  readOnly: boolean;
  icon: ReactNode;
  topbar: ReactNode;
  secret?: string;
}

export const Notebook = ({
  notebookId,
  readOnly,
  icon,
  secret,
  topbar,
}: NotebookProps) => {
  // Computer
  const [computer] = useState(() => new Computer());

  // Editor
  const editor = useCreateEditor({
    notebookId,
    readOnly,
    computer,
  });

  // DocSync
  const [loaded, setLoaded] = useState(false);
  const [loadedLocally, setLoadedLocally] = useState(false);
  const onLoaded: OnLoadedCallback = useCallback(
    (source) => {
      if (source === 'remote') {
        if (!loaded) {
          setLoaded(true);
        }
      } else if (source === 'local') {
        if (!loadedLocally) {
          setLoadedLocally(true);
        }
      }
    },
    [loaded, loadedLocally]
  );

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
  });

  return (
    <ComputerContextProvider computer={computer}>
      <EditorReadOnlyContext.Provider value={readOnly}>
        <ResultsContext.Provider value={computer.results.asObservable()}>
          <NotebookPage
            notebook={
              <Editor
                notebookId={notebookId}
                readOnly={readOnly}
                loaded={loaded}
                editor={editor}
              />
            }
            notebookIcon={icon}
            topbar={topbar}
          />
        </ResultsContext.Provider>
      </EditorReadOnlyContext.Provider>
    </ComputerContextProvider>
  );
};
