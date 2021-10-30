import { FC, useMemo, useState } from 'react';
import { Doc as YDoc } from 'yjs';
import {
  useCursors,
  withCursor,
  withYjs,
  YjsEditor,
  CursorEditor,
  SyncElement,
} from 'slate-yjs';
import * as awareness from 'y-protocols/awareness';
import {
  ProgramBlocksContextProvider,
  ResultsContextProvider,
  ExternalAuthenticationContextProvider,
} from '@decipad/ui';
import { createEditor, Editor as EditorBase } from 'slate';
import { Plate, useStoreEditorRef } from '@udecode/plate';
import { nanoid } from 'nanoid';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { DropFile } from './components/DropFile';
import { Tooltip } from './components/Tooltip/Tooltip';
import { components, options, plugins } from './configuration';
import { useDocSync } from './plugins/DocSync/useDocSync';
import {
  editorProgramBlocks,
  useLanguagePlugin,
} from './plugins/Language/useLanguagePlugin';
import { useNotebookTitlePlugin } from './plugins/NotebookTitle/useNotebookTitlePlugin';
import {
  SlashCommandsSelect,
  useSlashCommandsPlugin,
} from './plugins/SlashCommands';
import { UploadDialogue } from './plugins/UploadData/components/UploadDialogue';
import { useImportDataPlugin } from './plugins/ImportData/useImportDataPlugin';
import { useExternalDataPlugin } from './plugins/ExternalData/useExternalDataPlugin';
import { useUploadDataPlugin } from './plugins/UploadData/useUploadDataPlugin';

export interface EditorProps {
  padId: string;
  readOnly: boolean;
  authSecret?: string;
  autoFocus: boolean;
}

// TODO how to figure out when we have read only permissions on the pad

const SlateEditor = ({
  padId,
  // authSecret,
  autoFocus,
  readOnly,
}: EditorProps) => {
  // TODO: pass authSecret to docsync
  const [editorId] = useState(nanoid);
  const editor1 = useStoreEditorRef(editorId);

  const { getSlashCommandsProps, plugin: slashCommandsPlugin } =
    useSlashCommandsPlugin();

  const { results, languagePlugin } = useLanguagePlugin();

  // DocSync
  let editor: (EditorBase & YjsEditor & CursorEditor) | undefined = useDocSync({
    padId,
    editor: editor1,
  });

  if (!editor) {
    // just a fake doc if we have no editor so that we can use the useCursors hook below
    const doc = new YDoc();
    const shared = doc.getArray<SyncElement>('content');
    editor = withCursor(
      withYjs(createEditor(), shared),
      new awareness.Awareness(new YDoc())
    );
  }
  // Cursor remote presence
  useCursors(editor);

  const notebookTitlePlugin = useNotebookTitlePlugin({ padId });

  // upload / import data
  const {
    startUpload,
    uploadState,
    clearAll: clearAllUploads,
  } = useUploadDataPlugin({ editor });
  const importDataPlugin = useImportDataPlugin();
  const { createOrUpdateExternalData } = useExternalDataPlugin({ editor });

  const editorPlugins = useMemo(
    () => [
      ...plugins,
      slashCommandsPlugin,
      languagePlugin,
      notebookTitlePlugin,
      importDataPlugin,
    ],
    [slashCommandsPlugin, languagePlugin, notebookTitlePlugin, importDataPlugin]
  );

  const programBlocks = editor ? editorProgramBlocks(editor) : {};

  return (
    <ResultsContextProvider value={results}>
      <ProgramBlocksContextProvider value={programBlocks}>
        <ExternalAuthenticationContextProvider
          value={{ createOrUpdateExternalData }}
        >
          <DropFile editor={editor} startUpload={startUpload} padId={padId}>
            <Plate
              id={editorId}
              plugins={editorPlugins}
              options={options}
              components={components}
              editableProps={{ autoFocus, readOnly }}
            >
              <Tooltip />
              <SlashCommandsSelect {...getSlashCommandsProps()} />
              <UploadDialogue
                uploadState={uploadState}
                clearAll={clearAllUploads}
              />
            </Plate>
          </DropFile>
        </ExternalAuthenticationContextProvider>
      </ProgramBlocksContextProvider>
    </ResultsContextProvider>
  );
};

export const Editor = (props: EditorProps): ReturnType<FC> => {
  console.log('EDITOR:', props);
  return (
    <DndProvider backend={HTML5Backend}>
      <SlateEditor key={props.padId} {...props} />
    </DndProvider>
  );
};
