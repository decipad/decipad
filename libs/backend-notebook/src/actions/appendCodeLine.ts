import { getNodeString, insertNodes, getNode } from '@udecode/plate';
import {
  CodeLineV2Element,
  CodeLineElement,
  ELEMENT_CODE_LINE_V2,
  ELEMENT_CODE_LINE_V2_CODE,
  ELEMENT_STRUCTURED_VARNAME,
  ELEMENT_CODE_LINE,
} from '@decipad/editor-types';
import { nanoid } from 'nanoid';
import { getDefined } from '@decipad/utils';
import { Action, ActionParams } from './types';
import { appendPath } from '../utils/appendPath';
import {} from '../../../editor-types/src/value';

export const appendCodeLine: Action<'appendCodeLine'> = {
  summary: 'appends a code line to the notebook',
  parameters: [],
  responses: {
    '200': {
      description: 'OK',
      schemaName: 'CreateResult',
    },
  },
  requiresNotebook: true,
  returnsActionResultWithNotebookError: true,
  requestBody: {
    schema: {
      type: 'object',
      properties: {
        variableName: {
          description:
            'the name of the variable to create. Should be unique and have no spaces or weird characters.',
          type: 'string',
        },
        codeExpression: {
          description: 'decipad language code expression for this variable',
          type: 'string',
        },
      },
      required: ['variableName', 'codeExpression'],
    },
  },
  validateParams: (params): params is ActionParams<'appendCodeLine'> =>
    typeof params.variableName === 'string' &&
    typeof params.codeExpression === 'string',
  handler: (editor, { variableName, codeExpression }) => {
    let newCodeLine: CodeLineElement | CodeLineV2Element;
    if (codeExpression.replaceAll(' ', '').startsWith(`${variableName}=`)) {
      // looking at an advanced code block
      newCodeLine = {
        type: ELEMENT_CODE_LINE,
        id: nanoid(),
        children: [{ text: codeExpression }],
      };
    } else {
      newCodeLine = {
        type: ELEMENT_CODE_LINE_V2,
        id: nanoid(),
        children: [
          {
            type: ELEMENT_STRUCTURED_VARNAME,
            id: nanoid(),
            children: [
              {
                text: variableName,
              },
            ],
          },
          {
            type: ELEMENT_CODE_LINE_V2_CODE,
            id: nanoid(),
            children: [{ text: codeExpression }],
          },
        ],
      };
    }

    const insertCodeLinePath = appendPath(editor);

    insertNodes(editor, [newCodeLine], { at: insertCodeLinePath });

    const actualElement = getDefined(
      getNode<CodeLineV2Element>(editor, insertCodeLinePath)
    );
    return {
      createdElementId: actualElement.id,
      createdElementType: actualElement.type,
      createdElementName: getNodeString(actualElement.children[0]),
    };
  },
};
