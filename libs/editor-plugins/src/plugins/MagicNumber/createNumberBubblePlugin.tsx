import { createTPluginFactory, ELEMENT_NUMBER_BUBBLE } from '@decipad/editor-types';
import { NumberBubble } from '@decipad/editor-components';

export const createNumberBubblePlugin = createTPluginFactory({
  key: ELEMENT_NUMBER_BUBBLE,
  type: ELEMENT_NUMBER_BUBBLE,
  isInline: true,
  isElement: true,
  isVoid: false,
  component: NumberBubble,
});
