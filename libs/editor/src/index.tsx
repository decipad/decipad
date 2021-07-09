import React, { useMemo, useState } from 'react';
import { createEditor, Node } from 'slate';
import styled from '@emotion/styled';
import { ELEMENT_H1, SlatePlugins, pipe, withSlatePlugins } from '@udecode/slate-plugins';
import { ResultsContextProvider } from '@decipad/ui';
import { SideFormattingMenu } from './components/SideFormattingMenu';
import { DropFile } from './components/DropFile';
import { components, options, plugins } from './configuration';
import {
  SlashCommandsSelect,
  useSlashCommandsPlugin,
} from './plugins/SlashCommands';
import { useEditor } from './hooks/useEditor';

const Wrapper = styled('div')`
  padding-top: 25px;
`;

export const Editor = ({ padId }: { padId: string }) => {
  const [value, setValue] = useState<Node[] | undefined>(undefined);

  const { getSlashCommandsProps, plugin: slashCommandsPlugin } =
    useSlashCommandsPlugin();

  const editorPlugins = useMemo(
    () => [...plugins, slashCommandsPlugin],
    [slashCommandsPlugin]
  );

  const editor = useState(() => pipe(
    createEditor(),
    withSlatePlugins({
      id: padId,
      plugins: editorPlugins,
      options,
      components,
    })))[0];

  const { onChangeLanguage, results } = useEditor({
    padId,
    editor,
    setValue,
  });

  if (!value || !editor) {
    return (
      <span>Loading...</span>
    );
  }

  return (
    <ResultsContextProvider key={padId} value={results}>
      <DropFile editor={editor}>
        <Wrapper>
          <SlatePlugins
            value={value}
            id={padId}
            editor={editor}
            plugins={editorPlugins}
            initialValue={[{ type: ELEMENT_H1, children: [{ text: '' }] }]}
            options={options}
            components={components}
            editableProps={{ autoFocus: true }}
            onChange={onChangeLanguage}
          />
          <SlashCommandsSelect {...getSlashCommandsProps()} />
          <SideFormattingMenu />
        </Wrapper>
      </DropFile>
    </ResultsContextProvider>
  );
};
