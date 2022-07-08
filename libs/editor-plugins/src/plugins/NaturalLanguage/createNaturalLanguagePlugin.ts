import { Computer } from '@decipad/computer';
import { ELEMENT_PARAGRAPH, MyPlatePlugin } from '@decipad/editor-types';
import { decorateInlineVariables } from './decorateInlineVariables';

export type { RangeWithInlineVariable } from './decorateInlineVariables';

export const createNaturalLanguagePlugin = (
  computer: Computer
): MyPlatePlugin => {
  return {
    key: ELEMENT_PARAGRAPH,
    decorate: decorateInlineVariables(computer, ELEMENT_PARAGRAPH),
  };
};
