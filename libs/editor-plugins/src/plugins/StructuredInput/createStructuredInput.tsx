import {
  StructuredInput,
  StructuredInputChildren,
} from '@decipad/editor-components';
import {
  createTPluginFactory,
  ELEMENT_STRUCTURED_IN,
  ELEMENT_STRUCTURED_IN_CHILD,
} from '@decipad/editor-types';

export const createStructuredInput = createTPluginFactory({
  key: ELEMENT_STRUCTURED_IN,
  isElement: true,
  isVoid: false,
  component: StructuredInput,
});

export const createStructuredInputChildren = createTPluginFactory({
  key: ELEMENT_STRUCTURED_IN_CHILD,
  isElement: true,
  component: StructuredInputChildren,
});
