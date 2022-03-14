import { ELEMENT_FETCH } from '@decipad/editor-types';
import {
  getPlatePluginTypes,
  getRenderElement,
  PlatePlugin,
} from '@udecode/plate';

export const useFetchDataPlugin = (): PlatePlugin => {
  return {
    renderElement: getRenderElement(ELEMENT_FETCH),
    voidTypes: getPlatePluginTypes(ELEMENT_FETCH),
  };
};
