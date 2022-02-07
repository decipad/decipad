import { getRenderElement, PlatePlugin } from '@udecode/plate';
import { ELEMENT_INPUT } from '../../elements';

export const createInteractiveInputPlugin = (): PlatePlugin => {
  return {
    renderElement: getRenderElement([ELEMENT_INPUT]),
    voidTypes: () => [ELEMENT_INPUT],
  };
};
