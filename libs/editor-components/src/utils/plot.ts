import type { MyEditor, PlotElement } from '@decipad/editor-types';
import { ELEMENT_PLOT, PlotDefaultColorScheme } from '@decipad/editor-types';
import { insertNodes, requirePathBelowBlock } from '@decipad/editor-utils';
import type { MarkType } from '@decipad/ui';
import cloneDeep from 'lodash.clonedeep';
import { nanoid } from 'nanoid';
import type { Path } from 'slate';

const getPlotElement = (
  markType: MarkType = 'bar',
  sourceVarName = ''
): PlotElement => ({
  id: nanoid(),
  type: ELEMENT_PLOT,
  title: '',
  sourceVarName,
  xColumnName: '',
  yColumnName: '',
  labelColumnName: '',
  markType,
  thetaColumnName: '',
  sizeColumnName: '',
  colorColumnName: '',
  y2ColumnName: '',
  otherColumnNames: [],
  orientation: 'horizontal',
  lineVariant: 'simple',
  barVariant: 'grouped',
  startFromZero: false,
  grid: true,
  colorScheme: PlotDefaultColorScheme,
  children: [{ text: '' }],
});

export const insertPlotBelow = (
  editor: MyEditor,
  path: Path,
  type?: MarkType,
  varName?: string
): void => {
  const plot = cloneDeep(getPlotElement(type, varName));

  const newPath = requirePathBelowBlock(editor, path);

  insertNodes(editor, [plot], { at: newPath });
};
