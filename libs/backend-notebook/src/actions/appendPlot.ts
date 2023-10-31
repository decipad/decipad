import { ELEMENT_PLOT, PlotElement, TableElement } from '@decipad/editor-types';
import { nanoid } from 'nanoid';
import { ActionParams, RequiresNotebookAction } from './types';
import { appendPath } from '../utils/appendPath';
import { getNodeString, insertNodes } from '@udecode/plate';
import { getTableById } from './utils/getTablebyId';
import { PlotParams } from '../types';
import { getDefined } from '@decipad/utils';

const getPlotParams = (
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
    sourceVarName: table.id,
  };
  if (plotType === 'arc') {
    return {
      ...baseParams,
      ...plotParams,
      colorColumnName: plotParams.colorColumnName ?? columnNames[0],
      thetaColumnName: plotParams.thetaColumnName ?? columnNames[1],
      children: [{ text: '' }],
    };
  }
  return {
    ...baseParams,
    ...plotParams,
    xColumnName: plotParams.xColumnName ?? columnNames[0],
    yColumnName: plotParams.yColumnName ?? columnNames[1],
    title: `Data view for ${tableName}`,
    children: [{ text: '' }],
  };
};

export const appendPlot: RequiresNotebookAction<'appendPlot'> = {
  summary: 'appends a plot (or graph) to the notebook',
  description:
    'plots or graphs can be cartesian or pie charts (plot type "arc"). Cartesian chart types can be bar, line, area, tick or point.',
  parameters: [],
  responses: {
    '200': {
      description: 'OK',
      schemaName: 'CreateResult',
    },
  },
  requiresNotebook: true,
  requestBody: {
    schema: {
      type: 'object',
      properties: {
        tableId: {
          description: 'the id of the source table for this plot',
          type: 'string',
        },
        plotParams: {
          description: 'parameters for the plot',
          type: 'object',
          properties: {
            plotType: {
              type: 'string',
              enum: [
                'bar',
                'circle',
                'square',
                'tick',
                'line',
                'area',
                'point',
                'arc',
              ],
            },
            xColumnName: {
              type: 'string',
            },
            yColumnName: {
              type: 'string',
            },
            sizeColumnName: {
              type: 'string',
            },
            colorColumnName: {
              type: 'string',
            },
            thetaColumnName: {
              type: 'string',
            },
            y2ColumnName: {
              type: 'string',
            },
          },
        },
      },
      required: ['tableId', 'plotParams'],
    },
  },
  validateParams: (params): params is ActionParams<'appendPlot'> =>
    typeof params.tableId === 'string' &&
    params.plotParams != null &&
    typeof params.plotParams === 'object',
  handler: (editor, { tableId, plotParams }) => {
    const [table] = getTableById(editor, tableId);

    const newPlot = getPlotParams(plotParams, table);
    insertNodes(editor, [newPlot], { at: appendPath(editor) });
    return {
      createdElementId: newPlot.id,
      createdElementType: getDefined(newPlot.type),
      createdElementName: getDefined(newPlot.title),
    };
  },
};
