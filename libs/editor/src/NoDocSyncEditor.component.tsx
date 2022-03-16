import { Editor } from '@decipad/editor-types';
import { ProgramBlocksContextProvider } from '@decipad/ui';
import {
  ResultsContext,
  ComputerContextProvider,
} from '@decipad/react-contexts';
import { useCodeVariableHighlightPlugin } from '@decipad/editor-plugins';
import {
  Plate,
  PlateProps,
  PlateProvider,
  usePlateEditorRef,
} from '@udecode/plate';
import { FC, useMemo } from 'react';
import * as configuration from './configuration';
import { emptyNotebook, introNotebook } from './exampleNotebooks';
import { useLanguagePlugin } from './plugins';
import { Tooltip } from './components';
import { POPULATE_PLAYGROUND } from './utils/storage';
import { editorProgramBlocks } from './utils/editorProgramBlocks';

const NO_DOC_SYNC_EDITOR_ID = 'nodocsynceditorid';

export const NoDocSyncEditorBase = (props: PlateProps): ReturnType<FC> => {
  const editor = usePlateEditorRef(NO_DOC_SYNC_EDITOR_ID);
  const { results, plugins } = useLanguagePlugin({
    editorId: NO_DOC_SYNC_EDITOR_ID,
  });
  const programBlocks = editor
    ? editorProgramBlocks(editor as unknown as Editor)
    : {};
  const codeVariableHighlightPlugin = useCodeVariableHighlightPlugin();

  const editorPlugins = useMemo(
    () => [...configuration.plugins, ...plugins, codeVariableHighlightPlugin],
    [codeVariableHighlightPlugin, plugins]
  );

  return (
    <ResultsContext.Provider value={results}>
      <ProgramBlocksContextProvider value={programBlocks}>
        <Plate
          id={NO_DOC_SYNC_EDITOR_ID}
          plugins={editorPlugins}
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
    <PlateProvider id={NO_DOC_SYNC_EDITOR_ID}>
      <ComputerContextProvider>
        <NoDocSyncEditorBase {...props} />
      </ComputerContextProvider>
    </PlateProvider>
  );
};
