import { Action, ActionParams } from './types';
import {} from '../../../editor-types/src/value';
import { notAcceptable, notFound } from '@hapi/boom';
import {
  findNode,
  insertNodes,
  isElement,
  removeNodes,
  withoutNormalizing,
} from '@udecode/plate';
import {
  ELEMENT_CODE_LINE,
  ELEMENT_CODE_LINE_V2,
  type AnyElement,
  ELEMENT_VARIABLE_DEF,
  ELEMENT_CAPTION,
  ELEMENT_EXPRESSION,
  VariableDefinitionElement,
} from '@decipad/editor-types';
import { matchElementId } from '../utils/matchElementId';
import { nanoid } from 'nanoid';
import { requirePathBelowBlock } from '@decipad/editor-utils';
import { findElementByVariableName } from './utils/findElementByVariableName';

export const turnCodeLineToInputWidget: Action<'turnCodeLineToInputWidget'> = {
  summary: 'creates input widget from a variable',
  parameters: {
    codeLineId: {
      description: 'the id of the code line you need to change',
      required: true,
      schema: {
        type: 'string',
      },
    },
  },
  response: {
    schemaName: 'CreateResult',
  },
  requiresNotebook: true,
  returnsActionResultWithNotebookError: true,
  validateParams: (
    params
  ): params is ActionParams<'turnCodeLineToInputWidget'> =>
    typeof params.codeLineId === 'string',
  handler: (editor, { codeLineId }) => {
    let entry: TNodeEntry<AnyElement> | undefined;

    try {
      entry = findNode<AnyElement>(editor, {
        match: matchElementId(codeLineId),
        block: true,
      });
      if (!entry || !isElement(entry[0])) {
        throw notFound(`Could not find code line with id ${codeLineId}`);
      }
    } catch (err) {
      console.error(err);
      console.log('trying to find by variable name');
      entry = findElementByVariableName(editor, codeLineId);
      if (!entry || !isElement(entry[0])) {
        throw notFound(`Could not find code line: ${codeLineId}`);
      }
    }
    const [codeLine, codeLinePath] = entry;
    if (
      codeLine.type !== ELEMENT_CODE_LINE_V2 &&
      codeLine.type !== ELEMENT_CODE_LINE
    ) {
      throw notAcceptable(`element with id ${codeLineId} is not a code line`);
    }

    console.log(codeLine);

    withoutNormalizing(editor, () => {
      insertNodes(
        editor,
        [
          {
            id: codeLine.id,
            type: ELEMENT_VARIABLE_DEF,
            variant: 'expression',
            children: [
              {
                id: nanoid(),
                type: ELEMENT_CAPTION,
                children: [{ text: codeLine.children[0].children[0].text }],
              },
              {
                id: nanoid(),
                type: ELEMENT_EXPRESSION,
                children: [{ text: codeLine.children[1].children[0].text }],
              },
            ],
          } as VariableDefinitionElement,
        ],
        { at: requirePathBelowBlock(editor, codeLinePath) }
      );
      removeNodes(editor, { at: codeLinePath });
    });
  },
};
