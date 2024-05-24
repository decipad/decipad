import type { PlotElement, TableElement } from '@decipad/editor-types';
import { ELEMENT_PLOT, defaultPlotParams } from '@decipad/editor-types';
import { getExprRef } from '@decipad/remote-computer';
import { nanoid } from 'nanoid';
import type { PlotParams } from '../../types';
import { getNodeString } from '../../utils/getNodeString';

export const getPlotParams = (
  plotParams: Partial<PlotParams>,
  table: TableElement
): PlotElement => {
  const tableName = getNodeString(table.children[0].children[0]);
  const columnNames = table.children[1].children.map(getNodeString);
  const { plotType = 'bar' } = plotParams;
  const baseParams: Pick<
    PlotElement,
    'type' | 'id' | 'markType' | 'sourceVarName'
  > = {
    type: ELEMENT_PLOT,
    id: nanoid(),
    markType: plotType,
    sourceVarName: getExprRef(table.id),
  };
  return {
    ...baseParams,
    ...plotParams,
    ...defaultPlotParams,
    otherColumnNames: plotParams.otherColumnNames ?? [],
    xColumnName: plotParams.xColumnName ?? columnNames[0],
    yColumnName: plotParams.yColumnName ?? columnNames[1],
    title: `Data view for ${tableName}`,
    children: [{ text: '' }],
  };
};
