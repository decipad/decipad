import { createTPluginFactory, ELEMENT_DISPLAY } from '@decipad/editor-types';
import { Display } from '@decipad/editor-components';

export const createDisplayPlugin = createTPluginFactory({
  key: ELEMENT_DISPLAY,
  isElement: true,
  isVoid: true,
  component: Display,
  deserializeHtml: undefined,
  serializeHtml: undefined,
});
