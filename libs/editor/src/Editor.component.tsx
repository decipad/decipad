import { plugins } from '@decipad/editor-config';
import { ResultsContext } from '@decipad/react-contexts';
import {
  ExternalAuthenticationContextProvider,
  ProgramBlocksContextProvider,
} from '@decipad/ui';
import { identity } from '@decipad/utils';
import { captureException } from '@sentry/react';
import { Plate, PlatePluginComponent, useStoreEditorRef } from '@udecode/plate';
import { nanoid } from 'nanoid';
import { FC, useEffect, useMemo, useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import * as components from './components';
import * as configuration from './configuration';
import * as contexts from './contexts';
import { editorProgramBlocks, useLanguagePlugin } from './plugins';

export interface EditorProps {
  padId: string;
  readOnly: boolean;
  authSecret?: string;
}

const LoadingEditable = (): ReturnType<FC> => <>Loading editor...</>;
const renderLoadingEditable = () => <LoadingEditable />;

const EditorInternal = ({ padId, authSecret, readOnly }: EditorProps) => {
  const [editorId] = useState(nanoid);
  const [editorLoaded, setEditorLoaded] = useState(false);
  const editor = useStoreEditorRef(editorId);

  const { results, languagePlugin } = useLanguagePlugin();

  // DocSync
  const docsyncEditor = plugins.useDocSync({
    padId,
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

  const notebookTitlePlugin = plugins.useNotebookTitlePlugin({
    padId,
    readOnly,
  });

  // upload / fetchdata
  const {
    startUpload,
    uploadState,
    clearAll: clearAllUploads,
  } = plugins.useUploadDataPlugin({ editor });
  const fetchDataPlugin = plugins.useFetchDataPlugin();
  const { createOrUpdateExternalData } = plugins.useExternalDataPlugin({
    editor: docsyncEditor,
  });

  const editorPlugins = useMemo(
    () => [
      ...configuration.plugins,
      languagePlugin,
      notebookTitlePlugin,
      fetchDataPlugin,
    ],
    [languagePlugin, notebookTitlePlugin, fetchDataPlugin]
  );

  const programBlocks = docsyncEditor ? editorProgramBlocks(docsyncEditor) : {};

  return (
    <ResultsContext.Provider value={results}>
      <ProgramBlocksContextProvider value={programBlocks}>
        <ExternalAuthenticationContextProvider
          value={{ createOrUpdateExternalData }}
        >
          <components.DropFile
            editor={docsyncEditor}
            startUpload={startUpload}
            padId={padId}
          >
            <Plate
              id={editorId}
              renderEditable={editorLoaded ? identity : renderLoadingEditable}
              plugins={editorPlugins}
              options={configuration.options}
              components={
                configuration.components as Record<string, PlatePluginComponent>
              }
              editableProps={{ readOnly }}
            >
              <components.Tooltip />
              <components.UploadDialogue
                uploadState={uploadState}
                clearAll={clearAllUploads}
              />
            </Plate>
          </components.DropFile>
        </ExternalAuthenticationContextProvider>
      </ProgramBlocksContextProvider>
    </ResultsContext.Provider>
  );
};

export const Editor = (props: EditorProps): ReturnType<FC> => {
  return (
    <DndProvider backend={HTML5Backend}>
      <contexts.ComputerContextProvider>
        <EditorInternal key={props.padId} {...props} />
      </contexts.ComputerContextProvider>
    </DndProvider>
  );
};
