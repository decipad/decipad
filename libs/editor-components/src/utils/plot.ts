import { ELEMENT_PLOT, MyEditor, PlotElement } from '@decipad/editor-types';
import { Path } from 'slate';
import { insertNodes, requirePathBelowBlock } from '@decipad/editor-utils';
import { nanoid } from 'nanoid';
import { markTypes } from 'libs/ui/src/organisms/PlotParams/PlotParams';

type MarkType = typeof markTypes[number];

const getPlotElement = (markType: MarkType = 'bar') =>
  ({
    id: nanoid(),
    type: ELEMENT_PLOT,
    title: 'Chart',
    sourceVarName: '',
    xColumnName: '',
    yColumnName: '',
    markType,
    thetaColumnName: '',
    sizeColumnName: '',
    colorColumnName: '',
    children: [{ text: '' }],
  } as PlotElement);

export const insertPlotBelow = (
  editor: MyEditor,
  path: Path,
  type?: MarkType
): void => {
  insertNodes(editor, getPlotElement(type), {
    at: requirePathBelowBlock(editor, path),
  });
};
