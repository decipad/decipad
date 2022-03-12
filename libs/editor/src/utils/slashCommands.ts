import { organisms } from '@decipad/ui';
import { TEditor } from '@udecode/plate';
import { ComponentProps } from 'react';
import { Path, Transforms } from 'slate';
import { ELEMENT_FETCH, ELEMENT_H2, ELEMENT_H3 } from '../elements';
import { insertBlockOfTypeBelow } from './block';
import { insertCodeBlockBelow } from './codeBlock';
import { requireBlockParentPath } from './path';
import { insertTableBelow } from './table';

type SlashCommandHandler = Exclude<
  ComponentProps<typeof organisms.SlashCommandsMenu>['onExecute'],
  undefined
>;
export type SlashCommand = Parameters<SlashCommandHandler>[0];

export const execute = (
  editor: TEditor,
  path: Path,
  command: SlashCommand
): void => {
  switch (command) {
    case 'calculation-block':
      insertCodeBlockBelow(editor, path);
      break;
    case 'table':
      insertTableBelow(editor, path);
      break;
    case 'import':
      insertBlockOfTypeBelow(editor, path, ELEMENT_FETCH);
      break;
    case 'heading1':
      insertBlockOfTypeBelow(editor, path, ELEMENT_H2);
      break;
    case 'heading2':
      insertBlockOfTypeBelow(editor, path, ELEMENT_H3);
      break;
  }
  Transforms.delete(editor, { at: requireBlockParentPath(editor, path) });
};
