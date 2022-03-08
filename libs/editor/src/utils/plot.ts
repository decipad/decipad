import { insertNodes, TDescendant, TEditor } from '@udecode/plate';
import { Path } from 'slate';
import { ELEMENT_PLOT, PlotElement } from '@decipad/editor-types';
import { requirePathBelowBlock } from './path';

const plotElement: PlotElement = {
  type: ELEMENT_PLOT,
  sourceVarName: '',
  xColumnName: '',
  yColumnName: '',
  children: [{ text: '' }],
};

export const insertPlotBelow = (editor: TEditor, path: Path): void => {
  insertNodes<TDescendant>(editor, plotElement, {
    at: requirePathBelowBlock(editor, path),
  });
};
