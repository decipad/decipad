import {
  AcceptableChartShapesForCombo,
  MarkType,
  MyEditor,
  PlotElement,
} from '@decipad/editor-types';
import { setNodeProperty } from '../utils';

export const mapPlotProperties = (node: PlotElement) => {
  return {
    title: node.title ?? '',
    markType: node.markType ?? 'line',
    sourceVarName: node.sourceVarName,
    xColumnName: node.xColumnName,
    yColumnNames: node.yColumnNames,
  };
};

export const plotActions = {
  setTitle: (node: PlotElement, editor: MyEditor, title: string) =>
    setNodeProperty(editor, node, 'title', title),
  setMarkType: (node: PlotElement, editor: MyEditor, markType: MarkType) =>
    setNodeProperty(editor, node, 'markType', markType),
  setSourceVarName: (
    node: PlotElement,
    editor: MyEditor,
    sourceVarName: string
  ) => setNodeProperty(editor, node, 'sourceVarName', sourceVarName),
  setXColumnName: (node: PlotElement, editor: MyEditor, xColumnName: string) =>
    setNodeProperty(editor, node, 'xColumnName', xColumnName),
  setYColumnNames: (
    node: PlotElement,
    editor: MyEditor,
    yColumnNames: string[]
  ) => setNodeProperty(editor, node, 'yColumnNames', yColumnNames),
  setYColumnChartTypes: (
    node: PlotElement,
    editor: MyEditor,
    yColumnChartTypes: AcceptableChartShapesForCombo[]
  ) => setNodeProperty(editor, node, 'yColumnChartTypes', yColumnChartTypes),
};
