import { ELEMENT_MATRIX } from '@decipad/editor-types';
import { createPluginFactory } from '@udecode/plate-common';

export const createMatrixPlugin = createPluginFactory({
  key: ELEMENT_MATRIX,
  isElement: true,
  component: Matrix,
  isVoid: true,
});
