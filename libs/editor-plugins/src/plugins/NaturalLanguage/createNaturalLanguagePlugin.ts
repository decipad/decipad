import { Computer } from '@decipad/computer';
import { MyPlatePlugin } from '@decipad/editor-types';
import { ELEMENT_PARAGRAPH } from '@udecode/plate';
import { decorateInlineVariables } from './decorateInlineVariables';
export type { RangeWithInlineVariable } from './decorateInlineVariables';

export const createNaturalLanguagePlugin = (
  computer: Computer
): MyPlatePlugin => {
  return {
    key: ELEMENT_PARAGRAPH,
    isElement: true,
    decorate: decorateInlineVariables(computer, ELEMENT_PARAGRAPH),
  };
};
