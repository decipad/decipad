import {
  ResultsContext,
  ComputerContextProvider,
  useComputer,
} from '@decipad/react-contexts';
import {
  EditorPlaceholder,
  ExternalAuthenticationContextProvider,
  ProgramBlocksContextProvider,
} from '@decipad/ui';
import {
  useDocSync,
  useNotebookTitlePlugin,
  useUploadDataPlugin,
  useExternalDataPlugin,
} from '@decipad/editor-plugins';
import { captureException } from '@sentry/react';
import {
  Plate,
  PlateProvider,
  usePlateEditorRef,
  TEditor,
  createPlateEditor,
} from '@udecode/plate';
import { FC, useEffect, useMemo, useState } from 'react';
import * as components from './components';
import * as configuration from './configuration';
import { useLanguagePlugin } from './plugins';
import { editorProgramBlocks } from './utils/editorProgramBlocks';

export interface EditorProps {
  notebookId: string;
  readOnly: boolean;
  authSecret?: string;
}

interface EditorUtilsProps {
  notebookId: string;
}

const EditorUtils = ({ notebookId }: EditorUtilsProps) => {
  const editor = usePlateEditorRef(notebookId) as TEditor;

  // TODO: cursor remote presence
  // useCursors(editor);

  // upload / fetchdata
  const {
    startUpload,
    uploadState,
    clearAll: clearAllUploads,
  } = useUploadDataPlugin({ editor });
  return (
    <>
      <components.Tooltip />
      <components.UploadDialogue
        uploadState={uploadState}
        clearAll={clearAllUploads}
      />
      <components.DropFile
        editor={editor}
        startUpload={startUpload}
        notebookId={notebookId}
      />
    </>
  );
};

const EditorInternal = (props: EditorProps): ReturnType<FC> => {
  const { notebookId, authSecret, readOnly } = props;
  const languagePlugin = useLanguagePlugin();

  // plate editor
  const notebookTitlePlugin = useNotebookTitlePlugin({
    notebookId,
    readOnly,
  });
  const plugins = useMemo(
    () => [...configuration.plugins, languagePlugin, notebookTitlePlugin],
    [languagePlugin, notebookTitlePlugin]
  );
  const editor = createPlateEditor({
    id: notebookId,
    plugins,
  });

  // Editor loading and saving
  const [editorLoaded, setEditorLoaded] = useState(false);

  const docsyncEditor = useDocSync({
    notebookId,
    editor,
    authSecret,
    onError: captureException,
  });

  useEffect(() => {
    if (docsyncEditor) {
      docsyncEditor.onLoaded(() => {
        setEditorLoaded(true);
      });
      return () => {
        docsyncEditor.disconnect();
        docsyncEditor.destroy();
      };
    }
    return undefined;
  }, [docsyncEditor]);

  // computer stuff
  const computer = useComputer();
  const programBlocks = editorProgramBlocks(editor);

  // external data
  const { createOrUpdateExternalData } = useExternalDataPlugin({
    editor,
  });

  return (
    <ComputerContextProvider>
      <ExternalAuthenticationContextProvider
        value={{ createOrUpdateExternalData }}
      >
        <ProgramBlocksContextProvider value={programBlocks}>
          <ResultsContext.Provider value={computer.results.asObservable()}>
            {editorLoaded ? (
              <Plate editor={editor} editableProps={{ readOnly }}>
                <EditorUtils notebookId={notebookId} />
              </Plate>
            ) : (
              <EditorPlaceholder />
            )}
          </ResultsContext.Provider>
        </ProgramBlocksContextProvider>
      </ExternalAuthenticationContextProvider>
    </ComputerContextProvider>
  );
};

export const Editor = (props: EditorProps): ReturnType<FC> => {
  return (
    <PlateProvider id={props.notebookId}>
      <EditorInternal {...props} />
    </PlateProvider>
  );
};
