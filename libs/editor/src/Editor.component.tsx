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

const EditorUtils = ({ notebookId }: EditorProps) => {
  const editor = usePlateEditorRef(notebookId) as TEditor;

  const { createOrUpdateExternalData } = useExternalDataPlugin({
    editor,
  });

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
      <ExternalAuthenticationContextProvider
        value={{ createOrUpdateExternalData }}
      />
    </>
  );
};

const EditorInternal = (props: EditorProps): ReturnType<FC> => {
  const { notebookId, authSecret, readOnly } = props;
  const languagePlugin = useLanguagePlugin();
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

  return (
    <ProgramBlocksContextProvider value={programBlocks}>
      <ResultsContext.Provider value={computer.results.asObservable()}>
        <div css={{ display: editorLoaded ? 'unset' : 'none' }}>
          {!editorLoaded && <EditorPlaceholder />}
          <Plate editor={editor} editableProps={{ readOnly }}>
            <EditorUtils {...props} />
          </Plate>
        </div>
      </ResultsContext.Provider>
    </ProgramBlocksContextProvider>
  );
};

export const EditorWithProviders = (props: EditorProps): ReturnType<FC> => {
  return (
    <PlateProvider id={props.notebookId}>
      <ComputerContextProvider>
        <EditorInternal {...props} />
      </ComputerContextProvider>
    </PlateProvider>
  );
};

export const Editor = EditorWithProviders;
