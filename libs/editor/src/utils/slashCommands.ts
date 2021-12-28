import { ComponentProps } from 'react';
import { Path, Transforms } from 'slate';
import { organisms } from '@decipad/ui';
import { ELEMENT_H2, ELEMENT_H3, SPEditor } from '@udecode/plate';

import { ELEMENT_IMPORT_DATA } from './elementTypes';
import { insertBlockOfTypeBelow } from './block';
import { insertCodeBlockBelow } from './codeBlock';
import { insertTableBelow } from './table';
import { requireBlockParentPath } from './path';
import { useAnalytics } from 'apps/client/src/lib/useAnalytics';

type SlashCommandHandler = Exclude<
  ComponentProps<typeof organisms.SlashCommandsMenu>['onExecute'],
  undefined
>;
export type SlashCommand = Parameters<SlashCommandHandler>[0];

export const execute = (
  editor: SPEditor,
  path: Path,
  command: SlashCommand,
): void => {
  const analytics = useAnalytics();
  switch (command) {
    case 'calculation-block':
      insertCodeBlockBelow(editor, path);
      analytics?.track('calculation block created');
      break;
    case 'table':
      insertTableBelow(editor, path);
      break;
    case 'import-data':
      insertBlockOfTypeBelow(editor, path, ELEMENT_IMPORT_DATA);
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
