import { ComponentProps } from 'react';
import { Path, Transforms } from 'slate';
import { organisms } from '@decipad/ui';
import { SPEditor } from '@udecode/plate';

import {
  ELEMENT_H2,
  ELEMENT_H3,
  ELEMENT_FETCH,
  ELEMENT_COLUMNS,
} from '../elements';
import { insertBlockOfTypeBelow } from './block';
import { insertCodeBlockBelow } from './codeBlock';
import { insertTableBelow } from './table';
import { requireBlockParentPath } from './path';
import { insertInputBelow, insertInputSliderBelow } from './input';

type SlashCommandHandler = Exclude<
  ComponentProps<typeof organisms.SlashCommandsMenu>['onExecute'],
  undefined
>;
export type SlashCommand = Parameters<SlashCommandHandler>[0];

export const execute = (
  editor: SPEditor,
  path: Path,
  command: SlashCommand
): void => {
  switch (command) {
    case 'calculation-block':
      insertCodeBlockBelow(editor, path);
      break;
    case 'input':
      insertInputBelow(editor, path);
      break;
    case 'input-slider':
      insertInputSliderBelow(editor, path);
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
    case 'columns':
      insertBlockOfTypeBelow(editor, path, ELEMENT_COLUMNS);
      break;
  }
  Transforms.delete(editor, { at: requireBlockParentPath(editor, path) });
};
