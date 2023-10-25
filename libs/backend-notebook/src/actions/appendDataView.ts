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

export const appendDataView: Action<'appendDataView'> = {
  summary: 'appends a data view (pivot table) to the document',
  parameters: [],
  responses: {
    '200': {
      description: 'OK',
      schemaName: 'AppendResult',
    },
  },
  requiresNotebook: true,
  requestBody: {
    schema: {
      type: 'object',
      properties: {
        tableName: {
          description: 'the name of the table you want to use in the data view',
          type: 'string',
        },
        columnNames: {
          description:
            'the names of the columns from the table you want to use to the data view',
          type: 'array',
          items: {
            type: 'string',
            description: 'Column name',
          },
        },
      },
      required: ['tableName', 'columnNames'],
    },
  },
  validateParams: (params): params is ActionParams<'appendDataView'> =>
    typeof params.tableName === 'string' &&
    Array.isArray(params.columnNames) &&
    params.columnNames.every((colName) => typeof colName === 'string'),
  handler: (editor, { sourceTableName, columnNames }) => {
    const newDataView: DataViewElement = {
      type: ELEMENT_DATA_VIEW,
      id: nanoid(),
      children: [
        {
          type: ELEMENT_DATA_VIEW_CAPTION,
          id: nanoid(),
          children: [
            {
              type: ELEMENT_DATA_VIEW_NAME,
              id: nanoid(),
              children: [{ text: `Data View for ${sourceTableName}` }],
            },
          ],
        },
        {
          type: ELEMENT_DATA_VIEW_TR,
          id: nanoid(),
          children: columnNames.map((columnName) => ({
            type: ELEMENT_DATA_VIEW_TH,
            id: nanoid(),
            cellType: {
              kind: 'anything',
            },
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
