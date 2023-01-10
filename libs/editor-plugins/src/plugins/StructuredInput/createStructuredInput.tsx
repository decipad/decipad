import {
  StructuredInput,
  StructuredInputChildren,
  StructuredInputParent,
} from '@decipad/editor-components';
import {
  ELEMENT_STRUCTURED_IN,
  ELEMENT_STRUCTURED_IN_CHILD,
  ELEMENT_STRUCTURED_IN_PARENT,
  MyPlatePlugin,
} from '@decipad/editor-types';

export const createStructuredInputPlugin = (): MyPlatePlugin => ({
  key: ELEMENT_STRUCTURED_IN_PARENT,
  isElement: true,
  isVoid: false,
  component: StructuredInputParent,
  plugins: [
    {
      key: ELEMENT_STRUCTURED_IN,
      isElement: true,
      isVoid: false,
      component: StructuredInput,
    },
    {
      key: ELEMENT_STRUCTURED_IN_CHILD,
      isElement: true,
      component: StructuredInputChildren,
    },
  ],
});
