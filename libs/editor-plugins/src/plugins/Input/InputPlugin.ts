import { ELEMENT_INPUT } from '@decipad/editor-types';
import { createPluginFactory } from '@udecode/plate';
import { Input } from '../../plate-components';

export const createInputPlugin = createPluginFactory({
  key: ELEMENT_INPUT,
  type: ELEMENT_INPUT,
  isElement: true,
  component: Input,
  isVoid: true,
});
