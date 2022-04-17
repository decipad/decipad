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
import { createPlateEditor, Plate, PlatePlugin } from '@udecode/plate';
import { FC, useEffect, useMemo, useState } from 'react';
import * as components from './components';
import * as configuration from './configuration';
import { useLanguagePlugin } from './plugins';

type InsidePlateEditorProps = EditorProps & {
  plugins: PlatePlugin[];
  onLoaded: () => void;
};

const DeciPlateEditor = ({
  plugins,
  notebookId,
  authSecret,
  onLoaded,
}: InsidePlateEditorProps): ReturnType<FC> => {
  const editor = useMemo(() => {
    return createPlateEditor({
      id: notebookId,
      plugins,
    });
  }, [notebookId, plugins]);

  // doc sync
  const docsyncEditor = useDocSync({
    notebookId,
    editor,
    connectBc: true,
    authSecret,
    onError: captureException,
  });

  useEffect(() => {
    docsyncEditor?.onLoaded(onLoaded);
    return () => docsyncEditor?.removeAllEventListeners();
  }, [docsyncEditor, onLoaded]);

  // upload / fetchdata
  const {
    startUpload,
    uploadState,
    clearAll: clearAllUploads,
  } = useUploadDataPlugin({ editor });

  return (
    <Plate editor={editor}>
      <components.DropFile
        editor={editor}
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

  const editorPlugins = useMemo(() => {
    return [...configuration.plugins, languagePlugin, notebookTitlePlugin];
  }, [languagePlugin, notebookTitlePlugin]);

  return (
    <ResultsContext.Provider value={computer.results.asObservable()}>
      {!editorLoaded && <EditorPlaceholder />}
      <DeciPlateEditor
        {...props}
        plugins={editorPlugins}
        onLoaded={() => {
          if (!editorLoaded) {
            setEditorLoaded(true);
          }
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
