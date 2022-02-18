import { nanoid } from 'nanoid';
import { insertNodes, TDescendant, TEditor } from '@udecode/plate';
import { Path } from 'slate';
import { ELEMENT_PLOT } from '@decipad/editor-types';
import { requirePathBelowBlock } from './path';

const plotElement = {
  id: nanoid(),
  type: ELEMENT_PLOT,
  sourceVarName: '',
  xColumnName: '',
  yColumnName: '',
  children: [{ text: '' }],
} as const;

export const insertPlotBelow = (editor: TEditor, path: Path): void => {
  insertNodes<TDescendant>(editor, plotElement, {
    at: requirePathBelowBlock(editor, path),
  });
};
