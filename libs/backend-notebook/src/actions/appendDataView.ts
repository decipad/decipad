import {
  DataViewElement,
  ELEMENT_DATA_VIEW,
  ELEMENT_DATA_VIEW_CAPTION,
  ELEMENT_DATA_VIEW_NAME,
  ELEMENT_DATA_VIEW_TH,
  ELEMENT_DATA_VIEW_TR,
} from '@decipad/editor-types';
import { nanoid } from 'nanoid';
import { Action, ActionParams } from './types';
import { appendPath } from '../utils/appendPath';
import { getNodeString, insertNodes } from '@udecode/plate';
import { getTableById } from './utils/getTablebyId';

export const appendDataView: Action<'appendDataView'> = {
  summary:
    'appends a data view (pivot table) that summarizes and analyzes the data on a given table',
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
          description: 'the id of the table you want to use in the data view',
          type: 'string',
        },
        columns: {
          description:
            'the columns from the table you want to use to the data view',
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: {
                type: 'string',
                description: 'Column name',
              },
              aggregation: {
                type: 'string',
                description: 'Optional. Aggregates the data from the column',
                enum: [
                  'average',
                  'max',
                  'median',
                  'min',
                  'span',
                  'sum',
                  'stddev',
                ],
              },
              round: {
                type: 'string',
                description:
                  'Optional. The number of decimal places it rounds to. Use negative numbers to round to decimal points. Example: to round to the thousanth use "-3". When using dates you can round to "quarter", "year", "month" or "day"',
              },
            },
          },
        },
      },
      required: ['tableId', 'columns'],
    },
  },
  validateParams: (params): params is ActionParams<'appendDataView'> =>
    typeof params.tableId === 'string' &&
    Array.isArray(params.columns) &&
    params.columns.every((col) => col != null && typeof col === 'object'),
  handler: (editor, { tableId, columns }) => {
    const [table] = getTableById(editor, tableId);
    const tableName = getNodeString(table.children[0].children[0]);
    const newDataView: DataViewElement = {
      type: ELEMENT_DATA_VIEW,
      id: nanoid(),
      varName: tableId,
      children: [
        {
          type: ELEMENT_DATA_VIEW_CAPTION,
          id: nanoid(),
          children: [
            {
              type: ELEMENT_DATA_VIEW_NAME,
              id: nanoid(),
              children: [{ text: `Data View for ${tableName}` }],
            },
          ],
        },
        {
          type: ELEMENT_DATA_VIEW_TR,
          id: nanoid(),
          children: columns.map(({ name: columnName, aggregation, round }) => ({
            type: ELEMENT_DATA_VIEW_TH,
            id: nanoid(),
            cellType: {
              kind: 'anything',
            },
            aggregation,
            round,
            name: columnName,
            label: columnName,
            children: [{ text: '' }],
          })),
        },
      ],
    };

    insertNodes(editor, [newDataView], { at: appendPath(editor) });
    return {
      createdElementId: newDataView.id,
      createdElementType: newDataView.type,
      createdElementName: getNodeString(newDataView.children[0]),
    };
  },
};
