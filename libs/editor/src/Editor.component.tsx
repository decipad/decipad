import {
  plugins,
  contexts,
  components as editorComponents,
} from '@decipad/editor-config';
import { Editor as TEditor } from '@decipad/editor-types';
import { ResultsContext } from '@decipad/react-contexts';
import {
  ExternalAuthenticationContextProvider,
  ProgramBlocksContextProvider,
} from '@decipad/ui';
import { identity } from '@decipad/utils';
import { captureException } from '@sentry/react';
import { Plate, useEditorRef } from '@udecode/plate';
import { FC, useEffect, useMemo, useState } from 'react';
import * as components from './components';
import * as configuration from './configuration';
import { UploadDialogue } from './plate-components';
import { useLanguagePlugin } from './plugins';
import { editorProgramBlocks } from './utils/editorProgramBlocks';

export interface EditorProps {
  notebookId: string;
  readOnly: boolean;
  authSecret?: string;
}

const LoadingEditable = (): ReturnType<FC> => <>Loading editor...</>;
const renderLoadingEditable = () => <LoadingEditable />;

const EditorInternal = ({ notebookId, authSecret, readOnly }: EditorProps) => {
  const [editorLoaded, setEditorLoaded] = useState(false);
  const editor = useEditorRef() as TEditor;

  const { results, plugins: languagePlugins } = useLanguagePlugin();

  // DocSync
  const docsyncEditor = plugins.useDocSync({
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

  const notebookTitlePlugin = plugins.useNotebookTitlePlugin({
    notebookId,
    readOnly,
  });

  // upload / fetchdata
  const {
    startUpload,
    uploadState,
    clearAll: clearAllUploads,
  } = plugins.useUploadDataPlugin({ editor });
  const { createOrUpdateExternalData } = plugins.useExternalDataPlugin({
    editor: docsyncEditor,
  });

  const editorPlugins = useMemo(
    () => [...configuration.plugins, ...languagePlugins, notebookTitlePlugin],
    [languagePlugins, notebookTitlePlugin]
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
            notebookId={notebookId}
          >
            <Plate
              renderEditable={editorLoaded ? identity : renderLoadingEditable}
              plugins={editorPlugins}
              editableProps={{ readOnly }}
            >
              <editorComponents.Tooltip />
              <UploadDialogue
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
    <contexts.ComputerContextProvider>
      <EditorInternal key={props.notebookId} {...props} />
    </contexts.ComputerContextProvider>
  );
};
