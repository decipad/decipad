import { ELEMENT_INPUT } from '@decipad/editor-types';
import { createPluginFactory } from '@udecode/plate';
import { Input } from './Input';

export const createInputPlugin = createPluginFactory({
  key: 'INPUT_PLUGIN',
  type: ELEMENT_INPUT,
  isElement: true,
  component: Input,
  isVoid: true,
});
