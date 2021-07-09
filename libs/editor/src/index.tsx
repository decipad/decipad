import styled from '@emotion/styled';
import { ELEMENT_H1, SlatePlugins } from '@udecode/slate-plugins';
import React, { useMemo } from 'react';
import { SideFormattingMenu } from './components/SideFormattingMenu';
import { components, options, plugins } from './configuration';
import {
  SlashCommandsSelect,
  useSlashCommandsPlugin,
} from './plugins/SlashCommands';

const Wrapper = styled('div')`
  padding-top: 25px;
`;

export const Editor = () => {
  const { getSlashCommandsProps, plugin: slashCommandsPlugin } =
    useSlashCommandsPlugin();

  const editorPlugins = useMemo(
    () => [...plugins, slashCommandsPlugin],
    [slashCommandsPlugin]
  );

  return (
    <Wrapper>
      <SlatePlugins
        id="1"
        plugins={editorPlugins}
        initialValue={[{ type: ELEMENT_H1, children: [{ text: '' }] }]}
        options={options}
        components={components}
        editableProps={{ autoFocus: true }}
      />
      <SlashCommandsSelect {...getSlashCommandsProps()} />
      <SideFormattingMenu />
    </Wrapper>
  );
};
