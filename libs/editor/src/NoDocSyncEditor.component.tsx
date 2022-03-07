import { components, contexts, plugins } from '@decipad/editor-config';
import { ResultsContext } from '@decipad/react-contexts';
import { ProgramBlocksContextProvider } from '@decipad/ui';
import {
  Plate,
  PlatePluginComponent,
  PlateProps,
  useStoreEditorRef,
} from '@udecode/plate';
import { nanoid } from 'nanoid';
import { FC, useMemo, useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { emptyNotebook, introNotebook } from './exampleNotebooks';
import { POPULATE_PLAYGROUND } from './utils/storage';

export const NoDocSyncEditorBase = (props: PlateProps): ReturnType<FC> => {
  const [editorId] = useState(nanoid);

  const editor = useStoreEditorRef(editorId);

  const { results, languagePlugin } = plugins.useLanguagePlugin();
  const programBlocks = editor ? plugins.editorProgramBlocks(editor) : {};

  const editorPlugins = useMemo(
    () => [...plugins, languagePlugin],
    [languagePlugin]
  );

  return (
    <ResultsContext.Provider value={results}>
      <ProgramBlocksContextProvider value={programBlocks}>
        <Plate
          id={editorId}
          plugins={editorPlugins}
          options={options}
          components={components as Record<string, PlatePluginComponent>}
          initialValue={
            window.localStorage.getItem(POPULATE_PLAYGROUND) === 'true'
              ? introNotebook()
              : emptyNotebook()
          }
          {...props}
        >
          <Tooltip />
        </Plate>
      </ProgramBlocksContextProvider>
    </ResultsContext.Provider>
  );
};

export const NoDocSyncEditor = (props: PlateProps): ReturnType<FC> => {
  return (
    <DndProvider backend={HTML5Backend}>
      <contexts.ComputerContextProvider>
        <NoDocSyncEditorBase {...props} />
      </contexts.ComputerContextProvider>
    </DndProvider>
  );
};
