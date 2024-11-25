import { ELEMENT_DATA_TAB_CHILDREN } from '@decipad/editor-types';
import { createNormalizer } from './element-normalizer';
import { TEditor } from '@udecode/plate-common';

export const elementNormalizersDataTab = <T extends TEditor>(editor: T) => [
  createNormalizer(ELEMENT_DATA_TAB_CHILDREN)(editor),
];

