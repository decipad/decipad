import { elementChangeFunction } from '@decipad/editor-hooks';
import { MyPlatePlugin } from '@decipad/editor-types';

export const createElementChangePlugin = (): MyPlatePlugin => {
  return {
    key: 'ELEMENT_CHANGE_PLUGIN',
    withOverrides: elementChangeFunction,
  };
};
