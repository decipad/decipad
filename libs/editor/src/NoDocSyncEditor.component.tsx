import { nanoid } from 'nanoid';
import {
  Plate,
  PlatePluginComponent,
  PlateProps,
  useStoreEditorRef,
} from '@udecode/plate';
import { FC, useMemo, useEffect, useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import {
  ProgramBlocksContextProvider,
  ResultsContextProvider,
} from '@decipad/ui';
import { noop } from '@decipad/utils';
import {
  editorProgramBlocks,
  useLanguagePlugin,
} from './plugins/Language/useLanguagePlugin';
import { Tooltip } from './components';
import { createComponents, options, plugins } from './configuration';
import { ComputerContextProvider } from './contexts/Computer';

type NoDocSyncProps = PlateProps & {
  onCommand?: (cmd: string) => void;
};

export const NoDocSyncEditorBase = ({
  onCommand = noop,
  ...props
}: NoDocSyncProps): ReturnType<FC> => {
  const [editorId] = useState(nanoid);

  const editor = useStoreEditorRef(editorId);
  useEffect(() => {
    if (editor) {
      editor.children = [
        {
          type: 'h1',
          children: [
            {
              text: '',
            },
          ],
        },
        {
          type: 'p',
          children: [
            {
              text: '',
            },
          ],
        },
      ];
    }
  }, [editor]);

  const { results, languagePlugin } = useLanguagePlugin();
  const programBlocks = editor ? editorProgramBlocks(editor) : {};

  const editorPlugins = useMemo(
    () => [...plugins, languagePlugin],
    [languagePlugin]
  );

  const components = createComponents({ onCommand });

  return (
    <ResultsContextProvider value={results}>
      <ProgramBlocksContextProvider value={programBlocks}>
        <Plate
          id={editorId}
          plugins={editorPlugins}
          options={options}
          components={components as Record<string, PlatePluginComponent>}
          editableProps={{ autoFocus: true }}
          {...props}
        >
          <Tooltip />
        </Plate>
      </ProgramBlocksContextProvider>
    </ResultsContextProvider>
  );
};

export const NoDocSyncEditor = (props: NoDocSyncProps): ReturnType<FC> => {
  return (
    <DndProvider backend={HTML5Backend}>
      <ComputerContextProvider>
        <NoDocSyncEditorBase {...props} />
      </ComputerContextProvider>
    </DndProvider>
  );
};
