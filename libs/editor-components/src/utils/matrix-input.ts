import type { Path } from 'slate';
import cloneDeep from 'lodash/cloneDeep';
import { nanoid } from 'nanoid';
import type { TEditor } from '@udecode/plate-common';
import type { Computer } from '@decipad/computer-interfaces';
import type { MatrixInputElement } from '@decipad/editor-types';
import {
  ELEMENT_MATRIX_INPUT,
  ELEMENT_MATRIX_INPUT_CAPTION,
  ELEMENT_MATRIX_INPUT_DEFS,
  ELEMENT_MATRIX_INPUT_DIMENSION,
  ELEMENT_MATRIX_INPUT_VAR_NAME,
} from '@decipad/editor-types';
import { insertNodes, requirePathBelowBlock } from '@decipad/editor-utils';

const getInitialMatrixInputElement = (
  computer: Computer,
  varName?: string
): MatrixInputElement => {
  return {
    id: nanoid(),
    type: ELEMENT_MATRIX_INPUT,
    children: [
      {
        id: nanoid(),
        type: ELEMENT_MATRIX_INPUT_CAPTION,
        children: [
          {
            id: nanoid(),
            type: ELEMENT_MATRIX_INPUT_VAR_NAME,
            children: [
              {
                text: computer?.getAvailableIdentifier(
                  varName ? `${varName}Data` : 'DataView'
                ),
              },
            ],
          },
          {
            id: nanoid(),
            type: ELEMENT_MATRIX_INPUT_DEFS,
            children: [
              {
                id: nanoid(),
                type: ELEMENT_MATRIX_INPUT_DIMENSION,
                children: [{ text: '' }],
                axis: 'column',
                order: 0,
              },
            ],
          },
        ],
      },
    ],
  };
};

export const insertMatrixInputBelow = async (
  editor: TEditor,
  path: Path,
  computer: Computer,
  varName?: string
): Promise<void> => {
  const matrixInput = cloneDeep(
    await getInitialMatrixInputElement(computer, varName)
  );
  insertNodes(editor, [matrixInput], {
    at: requirePathBelowBlock(editor, path),
  });
};
