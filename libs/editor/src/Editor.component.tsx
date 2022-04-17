import {
  ResultsContext,
  ComputerContextProvider,
  useComputer,
} from '@decipad/react-contexts';
import { EditorPlaceholder } from '@decipad/ui';
import {
  useDocSync,
  useNotebookTitlePlugin,
  useUploadDataPlugin,
} from '@decipad/editor-plugins';
import { captureException } from '@sentry/react';
import { createPlateEditor, Plate, PlateEditor } from '@udecode/plate';
import { FC, useMemo, useState } from 'react';
import * as components from './components';
import * as configuration from './configuration';
import { useLanguagePlugin } from './plugins';

type InsidePlateEditorProps = EditorProps & {
  editor: PlateEditor;
  onLoaded: (source: 'local' | 'remote') => void;
};

const DeciPlateEditor = ({
  editor,
  notebookId,
  authSecret,
  onLoaded,
}: InsidePlateEditorProps): ReturnType<FC> => {
  // doc sync
  const docsyncEditor = useDocSync({
    notebookId,
    editor,
    authSecret,
    onLoaded,
    onError: captureException,
  });

  // upload / fetchdata
  const {
    startUpload,
    uploadState,
    clearAll: clearAllUploads,
  } = useUploadDataPlugin({ editor });

  return (
    <Plate editor={editor}>
      <components.DropFile
        editor={docsyncEditor}
        startUpload={startUpload}
        notebookId={notebookId}
      />
      <components.Tooltip />
      <components.UploadDialogue
        uploadState={uploadState}
        clearAll={clearAllUploads}
      />
    </Plate>
  );
};

export interface EditorProps {
  notebookId: string;
  readOnly: boolean;
  authSecret?: string;
}

const EditorInternal = (props: EditorProps) => {
  const { notebookId, readOnly } = props;
  const [editorLoaded, setEditorLoaded] = useState(false);

  const languagePlugin = useLanguagePlugin();
  const computer = useComputer();

  // DocSync

  // Cursor remote presence
  // useCursors(editor);

  const notebookTitlePlugin = useNotebookTitlePlugin({
    notebookId,
    readOnly,
  });

  const plugins = useMemo(() => {
    return [...configuration.plugins, languagePlugin, notebookTitlePlugin];
  }, [languagePlugin, notebookTitlePlugin]);

  const editor = useMemo(() => {
    return createPlateEditor({
      id: notebookId,
      plugins,
    });
  }, [notebookId, plugins]);

  return (
    <ResultsContext.Provider value={computer.results.asObservable()}>
      {!editorLoaded && <EditorPlaceholder />}
      <DeciPlateEditor
        {...props}
        editor={editor}
        onLoaded={() => {
          setEditorLoaded(true);
        }}
      />
    </ResultsContext.Provider>
  );
};

export const Editor = (props: EditorProps): ReturnType<FC> => {
  return (
    <ComputerContextProvider>
      <EditorInternal {...props} />
    </ComputerContextProvider>
  );
};
