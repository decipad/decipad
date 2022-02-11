import {
  getRenderElement,
  PlatePlugin,
  getPlatePluginTypes,
} from '@udecode/plate';
import { ELEMENT_INPUT_SLIDER } from '../../elements';

export const createInteractiveInputSliderPlugin = (): PlatePlugin => {
  return {
    renderElement: getRenderElement([ELEMENT_INPUT_SLIDER]),
    voidTypes: getPlatePluginTypes(ELEMENT_INPUT_SLIDER),
  };
};
