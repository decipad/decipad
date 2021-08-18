import {
  ProgramBlocksContextProvider,
  ResultsContextProvider,
  ELEMENT_IMPORT_DATA,
} from '@decipad/ui';
import { Plate, useStoreEditorRef } from '@udecode/plate';
import { nanoid } from 'nanoid';
import { FC, useMemo, useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Node, Transforms } from 'slate';
import { DropFile } from './components/DropFile';
import { FormattingToolbar } from './components/FormattingToolbar';
import { components, options, plugins } from './configuration';
import { useDocSyncPlugin } from './plugins/DocSync/useDocSyncPlugin';
import { useLanguagePlugin } from './plugins/Language/useLanguagePlugin';
import { useNotebookTitlePlugin } from './plugins/NotebookTitle/useNotebookTitlePlugin';
import {
  SlashCommandsSelect,
  useSlashCommandsPlugin,
} from './plugins/SlashCommands';
import { useImportDataPlugin } from './plugins/ImportData/useImportDataPlugin';

export { AnonymousDocSyncProvider, DocSyncProvider } from './contexts/DocSync';

export interface EditorProps {
  padId: string;
  autoFocus: boolean;
}

interface IdentifiableBlock {
  type: string;
  id: string;
}

const SlateEditor = ({ padId, autoFocus }: EditorProps) => {
  const [editorId] = useState(nanoid);
  const editor = useStoreEditorRef(editorId);

  const { getSlashCommandsProps, plugin: slashCommandsPlugin } =
    useSlashCommandsPlugin();

  const { results, languagePlugin } = useLanguagePlugin();

  const docSyncPlugin = useDocSyncPlugin({ padId, editor });

  const notebookTitlePlugin = useNotebookTitlePlugin({ padId });

  const importDataPlugin = useImportDataPlugin();

  const editorPlugins = useMemo(
    () => [
      ...plugins,
      slashCommandsPlugin,
      languagePlugin,
      docSyncPlugin,
      notebookTitlePlugin,
      importDataPlugin,
    ],
    [
      slashCommandsPlugin,
      languagePlugin,
      docSyncPlugin,
      notebookTitlePlugin,
      importDataPlugin,
    ]
  );

  const editorBlocks = (editor?.children || []) as Node[];

  const parsedProgramBlocks = editorBlocks
    .map((block, index) => {
      if (
        (block as unknown as IdentifiableBlock).type === ELEMENT_IMPORT_DATA
      ) {
        return {
          id: (block as unknown as IdentifiableBlock).id,
          index,
          varNameListeners: [],
        };
      }
      return undefined;
    })
    .filter(Boolean);

  const programBlocks = {
    setBlockVarName(blockId: string, varName: string): void {
      const idx = parsedProgramBlocks.findIndex((b) => b && b.id === blockId);
      if (editor && idx >= 0) {
        const block = parsedProgramBlocks[idx];
        if (block) {
          const location = [block.index];
          Transforms.setNodes(
            editor,
            { 'data-varname': varName } as Partial<Node>,
            { at: location }
          );
        }
      }
    },
  };

  return (
    <ResultsContextProvider value={results}>
      <ProgramBlocksContextProvider value={programBlocks}>
        <DropFile editor={editor}>
          <Plate
            id={editorId}
            plugins={editorPlugins}
            options={options}
            components={components}
            editableProps={{ autoFocus }}
          >
            <FormattingToolbar />
            <SlashCommandsSelect {...getSlashCommandsProps()} />
          </Plate>
        </DropFile>
      </ProgramBlocksContextProvider>
    </ResultsContextProvider>
  );
};

export const Editor = (props: EditorProps): ReturnType<FC> => {
  return (
    <DndProvider backend={HTML5Backend}>
      <SlateEditor key={props.padId} {...props} />
    </DndProvider>
  );
};
