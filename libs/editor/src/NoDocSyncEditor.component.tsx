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
import { FC, useMemo, useState } from 'react';
import { nanoid } from 'nanoid';
import * as configuration from './configuration';
import { emptyNotebook, introNotebook } from './exampleNotebooks';
import { useLanguagePlugin } from './plugins';
import { Tooltip } from './components';
import { POPULATE_PLAYGROUND } from './utils/storage';
import { editorProgramBlocks } from './utils/editorProgramBlocks';

export const NoDocSyncEditorBase = (props: PlateProps): ReturnType<FC> => {
  const [editorId] = useState(nanoid);
  const editor = usePlateEditorRef(editorId);
  const { results, plugins } = useLanguagePlugin({ editorId });
  const programBlocks = editor
    ? editorProgramBlocks(editor as unknown as Editor)
    : {};
  const codeVariableHighlightPlugin = useCodeVariableHighlightPlugin();

  const editorPlugins = useMemo(
    () => [...configuration.plugins, ...plugins, codeVariableHighlightPlugin],
    [codeVariableHighlightPlugin, plugins]
  );

  return (
    <PlateProvider id={editorId}>
      <ResultsContext.Provider value={results}>
        <ProgramBlocksContextProvider value={programBlocks}>
          <Plate
            id={editorId}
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
    </PlateProvider>
  );
};

export const NoDocSyncEditor = (props: PlateProps): ReturnType<FC> => {
  return (
    <ComputerContextProvider>
      <NoDocSyncEditorBase {...props} />
    </ComputerContextProvider>
  );
};
