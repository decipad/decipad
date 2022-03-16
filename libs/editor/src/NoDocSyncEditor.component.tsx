import { Editor } from '@decipad/editor-types';
import { ProgramBlocksContextProvider } from '@decipad/ui';
import { components, contexts } from '@decipad/editor-bits';
import { ResultsContext } from '@decipad/react-contexts';
import { Plate, PlateProps, useEditorRef } from '@udecode/plate';
import { FC, useMemo } from 'react';
import * as configuration from './configuration';
import { emptyNotebook, introNotebook } from './exampleNotebooks';
import { useLanguagePlugin } from './plugins';
import { POPULATE_PLAYGROUND } from './utils/storage';
import { editorProgramBlocks } from './utils/editorProgramBlocks';

export const NoDocSyncEditorBase = (props: PlateProps): ReturnType<FC> => {
  const editor = useEditorRef();
  const { results, plugins } = useLanguagePlugin();
  const programBlocks = editor
    ? editorProgramBlocks(editor as unknown as Editor)
    : {};

  const editorPlugins = useMemo(
    () => [...configuration.plugins, ...plugins],
    [plugins]
  );

  return (
    <ResultsContext.Provider value={results}>
      <ProgramBlocksContextProvider value={programBlocks}>
        <Plate
          plugins={editorPlugins}
          initialValue={
            window.localStorage.getItem(POPULATE_PLAYGROUND) === 'true'
              ? introNotebook()
              : emptyNotebook()
          }
          {...props}
        >
          <components.Tooltip />
        </Plate>
      </ProgramBlocksContextProvider>
    </ResultsContext.Provider>
  );
};

export const NoDocSyncEditor = (props: PlateProps): ReturnType<FC> => {
  return (
    <contexts.ComputerContextProvider>
      <NoDocSyncEditorBase {...props} />
    </contexts.ComputerContextProvider>
  );
};
