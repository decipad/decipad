import { Input } from '@decipad/editor-components';
import { ELEMENT_INPUT } from '@decipad/editor-types';
import { PlatePlugin } from '@udecode/plate';

export const InputPlugin: PlatePlugin = {
  key: ELEMENT_INPUT,
  isElement: true,
  isVoid: true,
  component: Input,
};
