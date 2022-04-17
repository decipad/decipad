import {
  ResultsContext,
  ComputerContextProvider,
  useComputer,
} from '@decipad/react-contexts';
import {
  EditorPlaceholder,
  ExternalAuthenticationContextProvider,
  ProgramBlocksContextProvider,
  ProgramBlocksContextValue,
} from '@decipad/ui';
import { identity } from '@decipad/utils';
import {
  useDocSync,
  useNotebookTitlePlugin,
  useUploadDataPlugin,
  useExternalDataPlugin,
} from '@decipad/editor-plugins';
import { captureException } from '@sentry/react';
import { Plate } from '@udecode/plate';
import { FC, useEffect, useMemo, useState } from 'react';
import { useSlateStatic } from 'slate-react';
import * as components from './components';
import * as configuration from './configuration';
import { useLanguagePlugin } from './plugins';
import { editorProgramBlocks } from './utils/editorProgramBlocks';

type InsidePlateEditorProps = EditorProps & {
  onLoaded: () => void;
  onProgramBlocks: (blocks: ReturnType<typeof editorProgramBlocks>) => void;
};

const InsidePlateEditor = ({
  notebookId,
  authSecret,
  onLoaded,
  onProgramBlocks,
}: InsidePlateEditorProps): ReturnType<FC> => {
  const editor = useSlateStatic();

  // doc sync
  const docsyncEditor = useDocSync({
    notebookId,
    editor,
    authSecret,
    onError: captureException,
  });

  useEffect(() => {
    if (docsyncEditor) {
      docsyncEditor.onLoaded(onLoaded);
    }
  }, [docsyncEditor, onLoaded]);

  // upload / fetchdata
  const {
    startUpload,
    uploadState,
    clearAll: clearAllUploads,
  } = useUploadDataPlugin({ editor });

  const { createOrUpdateExternalData } = useExternalDataPlugin({
    editor,
  });

  useEffect(() => {
    const { onChange } = editor;
    editor.onChange = () => {
      onProgramBlocks(editorProgramBlocks(editor));
      onChange.call(editor);
    };
    return () => {
      editor.onChange = onChange;
    };
  });

  return (
    <>
      <components.DropFile
        editor={editor}
        startUpload={startUpload}
        notebookId={notebookId}
      />
      <ExternalAuthenticationContextProvider
        value={{ createOrUpdateExternalData }}
      />
      <components.Tooltip />
      <components.UploadDialogue
        uploadState={uploadState}
        clearAll={clearAllUploads}
      />
    </>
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
  const [programBlocks, setProgramBlocks] = useState<ProgramBlocksContextValue>(
    {}
  );

  const languagePlugin = useLanguagePlugin();
  const computer = useComputer();

  // DocSync

  // Cursor remote presence
  // useCursors(editor);

  const notebookTitlePlugin = useNotebookTitlePlugin({
    notebookId,
    readOnly,
  });

  const editorPlugins = useMemo(
    () => [...configuration.plugins, languagePlugin, notebookTitlePlugin],
    [languagePlugin, notebookTitlePlugin]
  );

  return (
    <ResultsContext.Provider value={computer.results.asObservable()}>
      <ProgramBlocksContextProvider value={programBlocks}>
        {!editorLoaded && <EditorPlaceholder />}
        <Plate
          id={notebookId}
          renderEditable={identity}
          plugins={editorPlugins}
          editableProps={{ readOnly }}
        >
          <InsidePlateEditor
            {...props}
            onLoaded={() => {
              if (!editorLoaded) {
                setEditorLoaded(true);
              }
            }}
            onProgramBlocks={setProgramBlocks}
          />
        </Plate>
      </ProgramBlocksContextProvider>
    </ResultsContext.Provider>
  );
};

export const Editor = (props: EditorProps): ReturnType<FC> => {
  return (
    <ComputerContextProvider>
      <EditorInternal key={props.notebookId} {...props} />
    </ComputerContextProvider>
  );
};
