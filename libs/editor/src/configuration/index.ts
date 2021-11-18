import { createPlateOptions } from '@udecode/plate';
import { ELEMENT_DECILIVEDOC } from '@decipad/live-doc';
import { createPlateComponents } from '../utils/createPlateComponents';

export * from './plugins';

export const options = createPlateOptions({
  [ELEMENT_DECILIVEDOC]: {
    hotkey: 'mod+.',
  },
});

export const components = createPlateComponents();
