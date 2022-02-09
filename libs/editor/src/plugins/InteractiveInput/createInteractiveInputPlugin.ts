import {
  getRenderElement,
  PlatePlugin,
  getPlatePluginTypes,
} from '@udecode/plate';
import { ELEMENT_INPUT } from '../../elements';

export const createInteractiveInputPlugin = (): PlatePlugin => {
  return {
    renderElement: getRenderElement([ELEMENT_INPUT]),
    voidTypes: getPlatePluginTypes(ELEMENT_INPUT),
  };
};
