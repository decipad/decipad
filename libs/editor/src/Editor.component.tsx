import { Editor as TEditor } from '@decipad/editor-types';
import {
  ResultsContext,
  ComputerContextProvider,
} from '@decipad/react-contexts';
import {
  ExternalAuthenticationContextProvider,
  ProgramBlocksContextProvider,
} from '@decipad/ui';
import { identity } from '@decipad/utils';
import {
  useDocSync,
  useNotebookTitlePlugin,
  useUploadDataPlugin,
  useExternalDataPlugin,
  useCodeVariableHighlightPlugin,
} from '@decipad/editor-plugins';
import { captureException } from '@sentry/react';
import { Plate, PlateProvider, usePlateEditorRef } from '@udecode/plate';
import { FC, useEffect, useMemo, useState } from 'react';
import { nanoid } from 'nanoid';
import { UploadDialogue, Tooltip, DropFile } from './components';
import { useLanguagePlugin } from './plugins';
import { editorProgramBlocks } from './utils/editorProgramBlocks';
import { plugins } from './configuration';

export interface EditorProps {
  notebookId: string;
  readOnly: boolean;
  authSecret?: string;
}

const LoadingEditable = (): ReturnType<FC> => <>Loading editor...</>;
const renderLoadingEditable = () => <LoadingEditable />;

const EditorInternal = ({ notebookId, authSecret, readOnly }: EditorProps) => {
  const [editorId] = useState(nanoid);
  const [editorLoaded, setEditorLoaded] = useState(false);
  const editor = usePlateEditorRef(editorId) as TEditor;

  const { results, plugins: languagePlugins } = useLanguagePlugin({ editorId });
  const variableHighlightPlugin = useCodeVariableHighlightPlugin();

  // DocSync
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

  // Cursor remote presence
  // useCursors(editor);

  const notebookTitlePlugin = useNotebookTitlePlugin({
    notebookId,
    readOnly,
  });

  // upload / fetchdata
  const {
    startUpload,
    uploadState,
    clearAll: clearAllUploads,
  } = useUploadDataPlugin({ editor });
  const { createOrUpdateExternalData } = useExternalDataPlugin({
    editor: docsyncEditor,
  });

  const editorPlugins = useMemo(
    () => [
      ...plugins,
      ...languagePlugins,
      variableHighlightPlugin,
      notebookTitlePlugin,
    ],
    [languagePlugins, notebookTitlePlugin, variableHighlightPlugin]
  );

  const programBlocks = docsyncEditor ? editorProgramBlocks(docsyncEditor) : {};

  return (
    <PlateProvider id={editorId}>
      <ResultsContext.Provider value={results}>
        <ProgramBlocksContextProvider value={programBlocks}>
          <ExternalAuthenticationContextProvider
            value={{ createOrUpdateExternalData }}
          >
            <DropFile
              editor={docsyncEditor}
              startUpload={startUpload}
              notebookId={notebookId}
            >
              <Plate
                id={editorId}
                renderEditable={editorLoaded ? identity : renderLoadingEditable}
                plugins={editorPlugins}
                editableProps={{ readOnly }}
              >
                <Tooltip />
                <UploadDialogue
                  uploadState={uploadState}
                  clearAll={clearAllUploads}
                />
              </Plate>
            </DropFile>
          </ExternalAuthenticationContextProvider>
        </ProgramBlocksContextProvider>
      </ResultsContext.Provider>
    </PlateProvider>
  );
};

export const Editor = (props: EditorProps): ReturnType<FC> => {
  return (
    <ComputerContextProvider>
      <EditorInternal key={props.notebookId} {...props} />
    </ComputerContextProvider>
  );
};
