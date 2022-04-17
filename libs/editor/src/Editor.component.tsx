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
import {
  useDocSync,
  useNotebookTitlePlugin,
  useUploadDataPlugin,
  useExternalDataPlugin,
} from '@decipad/editor-plugins';
import { captureException } from '@sentry/react';
import { createPlateEditor, Plate, PlatePlugin } from '@udecode/plate';
import { FC, useEffect, useMemo, useState } from 'react';
import { dequal } from 'dequal';
import * as components from './components';
import * as configuration from './configuration';
import { useLanguagePlugin } from './plugins';
import { editorProgramBlocks } from './utils/editorProgramBlocks';

type InsidePlateEditorProps = EditorProps & {
  plugins: PlatePlugin[];
  onLoaded: () => void;
  onProgramBlocks: (blocks: ReturnType<typeof editorProgramBlocks>) => void;
};

const DeciPlateEditor = ({
  plugins,
  notebookId,
  authSecret,
  onLoaded,
  onProgramBlocks,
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

  const { createOrUpdateExternalData } = useExternalDataPlugin({
    editor,
  });

  // program blocks
  const [programBlocks, setProgramBlocks] = useState<
    ReturnType<typeof editorProgramBlocks>
  >({});

  useEffect(() => {
    onProgramBlocks(programBlocks);
  }, [onProgramBlocks, programBlocks]);

  useEffect(() => {
    const { onChange } = editor;
    editor.onChange = () => {
      const newBlocks = editorProgramBlocks(editor);
      if (!dequal(newBlocks, programBlocks)) {
        setProgramBlocks(newBlocks);
      }
      onChange.call(editor);
    };
    return () => {
      editor.onChange = onChange;
    };
  });

  return (
    <Plate editor={editor}>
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

  const editorPlugins = useMemo(() => {
    return [...configuration.plugins, languagePlugin, notebookTitlePlugin];
  }, [languagePlugin, notebookTitlePlugin]);

  return (
    <ResultsContext.Provider value={computer.results.asObservable()}>
      <ProgramBlocksContextProvider value={programBlocks}>
        {!editorLoaded && <EditorPlaceholder />}
        <DeciPlateEditor
          {...props}
          plugins={editorPlugins}
          onLoaded={() => {
            if (!editorLoaded) {
              setEditorLoaded(true);
            }
          }}
          onProgramBlocks={setProgramBlocks}
        />
      </ProgramBlocksContextProvider>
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
